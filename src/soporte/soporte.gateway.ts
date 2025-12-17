import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    MessageBody,
    ConnectedSocket
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SoporteService } from './soporte.service';
import { CreateMensajeDto } from './entity/dtos/CreateMensaje.dto';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/soporte' })
export class SoporteGateway implements OnGatewayConnection, OnGatewayDisconnect {

    @WebSocketServer()
    server: Server;

    constructor(private readonly soporteService: SoporteService) { }

    handleConnection(client: Socket) {
        console.log(`Cliente conectado: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        console.log(`Cliente desconectado: ${client.id}`);
    }

    // Evento 1: Unirse a una sala específica (SalaChat ID)
    @SubscribeMessage('unirse_sala')
    handleJoinRoom(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { sala_id: number }
    ) {
        const roomName = `sala_${payload.sala_id}`;
        client.join(roomName);
        console.log(`Cliente ${client.id} se unió a la sala: ${roomName}`);
        // Opcional: Notificar a la sala que alguien entró
        // this.server.to(roomName).emit('usuario_unido', { usuarioId: client.id });
    }

    // Evento 2: Enviar mensaje
    @SubscribeMessage('enviar_mensaje')
    async handleSendMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { sala_id: number; contenido: string; emisor_id: number }
    ) {
        // 1. Crear el DTO
        const createMensajeDto: CreateMensajeDto = {
            sala_id: payload.sala_id,
            contenido: payload.contenido,
        };

        try {
            // 2. Guardar en Base de Datos
            const mensajeGuardado = await this.soporteService.guardarMensaje(createMensajeDto, payload.emisor_id);

            // 3. Emitir a TODOS en esa sala (incluido el emisor para confirmar)
            this.server.to(`sala_${payload.sala_id}`).emit('nuevo_mensaje', mensajeGuardado);

        } catch (error) {
            // Si falla, avisar solo al que envió
            client.emit('error_mensaje', { mensaje: 'No se pudo enviar el mensaje', error: error.message });
        }
    }

    // Evento 3: Escribiendo... (Efecto visual)
    @SubscribeMessage('escribiendo')
    handleTyping(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { sala_id: number; usuario_nombre: string }
    ) {
        // Emitir a todos en la sala MENOS al que escribe
        client.broadcast.to(`sala_${payload.sala_id}`).emit('usuario_escribiendo', payload.usuario_nombre);
    }
}