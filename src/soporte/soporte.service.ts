import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SalaChat, EstadoSala } from './entity/sala_chat.entity';
import { Mensaje } from './entity/mensaje.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { CreateMensajeDto } from 'src/soporte/entity/dtos/CreateMensaje.dto';

@Injectable()
export class SoporteService {
    constructor(
        @InjectRepository(SalaChat)
        private salaRepository: Repository<SalaChat>,

        @InjectRepository(Mensaje)
        private mensajeRepository: Repository<Mensaje>,

        @InjectRepository(Usuario)
        private usuarioRepository: Repository<Usuario>,
    ) { }

    // 1. Crear solicitud de chat (Cliente)
    async solicitarSoporte(clienteId: number) {
        // Busca si ya existe una sala activa
        const salaActiva = await this.salaRepository.findOne({
            where: {
                cliente: { id: clienteId },
                estado: EstadoSala.PENDIENTE
            }
        });

        if (salaActiva) return salaActiva;

        const cliente = await this.usuarioRepository.findOneBy({ id: clienteId });
        if (!cliente) throw new NotFoundException('Usuario cliente no encontrado');

        const nuevaSala = this.salaRepository.create({
            cliente: cliente,
            estado: EstadoSala.PENDIENTE,
        });

        return await this.salaRepository.save(nuevaSala);
    }

    // 2. Obtener salas pendientes (Para el panel del admin/soporte)
    async obtenerSalasPendientes() {
        return await this.salaRepository.find({
            where: { estado: EstadoSala.PENDIENTE },
            relations: ['cliente'],
            order: { fecha_creacion: 'ASC' }
        });
    }

    // 3. Unirse a un chat (Soporte)
    async tomarChat(salaId: number, soporteId: number) {
        const sala = await this.salaRepository.findOneBy({ id: salaId });
        if (!sala) throw new NotFoundException('Sala de chat no encontrada');

        if (sala.estado !== EstadoSala.PENDIENTE) {
            throw new BadRequestException('Esta sala ya no está disponible');
        }

        const soporte = await this.usuarioRepository.findOneBy({ id: soporteId });
        if (!soporte) throw new NotFoundException('Usuario soporte no encontrado');

        sala.soporte = soporte;
        sala.estado = EstadoSala.EN_PROCESO;

        return await this.salaRepository.save(sala);
    }

    // 4. Guardar Mensaje (Usado por WebSocket y REST)
    async guardarMensaje(createMensajeDto: CreateMensajeDto, emisorId: number) {
        const { sala_id, contenido } = createMensajeDto;

        const sala = await this.salaRepository.findOne({
            where: { id: sala_id },
            relations: ['cliente', 'soporte'] // Importante cargar relaciones para validar
        });

        if (!sala) throw new NotFoundException('Sala no encontrada');

        // Validación de seguridad: ¿El que envía pertenece a la sala?
        const esCliente = sala.cliente.id === emisorId;
        // Usamos el operador ?. por si soporte es null todavía
        const esSoporte = sala.soporte?.id === emisorId;

        if (!esCliente && !esSoporte) {
            throw new BadRequestException('El usuario no tiene permiso para escribir en esta sala');
        }

        const emisor = await this.usuarioRepository.findOneBy({ id: emisorId });

        if (!emisor) {
            throw new NotFoundException('Usuario no encontrado');
        }

        const nuevoMensaje = this.mensajeRepository.create({
            sala: sala,
            emisor: emisor,
            contenido: contenido,
            leido: false,
        });

        // Guardamos y devolvemos el mensaje con la relación emisor cargada 
        // para que el frontend sepa quién lo envió inmediatamente
        const mensajeGuardado = await this.mensajeRepository.save(nuevoMensaje);
        return mensajeGuardado;
    }

    // 5. Historial de mensajes
    async obtenerHistorial(salaId: number) {
        return await this.mensajeRepository.find({
            where: { sala: { id: salaId } },
            relations: ['emisor'],
            order: { fecha_envio: 'ASC' },
        });
    }

    // 6. Cerrar sala
    async cerrarChat(salaId: number) {
        const sala = await this.salaRepository.findOneBy({ id: salaId });
        if (!sala) throw new NotFoundException('Sala no encontrada');

        sala.estado = EstadoSala.CERRADO;
        return await this.salaRepository.save(sala);
    }
}