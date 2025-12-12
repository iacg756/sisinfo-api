import { Injectable, NotFoundException } from '@nestjs/common';
import { Alerta } from './entity/alerta.entity';
import { CreateAlerta } from './entity/dtos/CreateAlerta.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class AlertaService {
  constructor(
    @InjectRepository(Alerta)
    private readonly alertaRepository: Repository<Alerta>,
  ) {}

  async getAllAlertas() {
    return await this.alertaRepository.find({
      order: { fecha_Creacion: 'DESC' },
    });
  }

  async getMisAlertas(usuarioId: number) {
    return await this.alertaRepository.find({
      where: { usuario_Id: usuarioId },
      order: { fecha_Creacion: 'DESC' },
    });
  }

  async getCantidadNoLeidas(usuarioId: number) {
    return await this.alertaRepository.count({
      where: { usuario_Id: usuarioId, leido: false },
    });
  }

  async gerOneAlerta(id: number) {
    const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id });
    if (!alerta) throw new NotFoundException('Alerta no encontrada.');
    return alerta;
  }

  async createAlerta(body: CreateAlerta) {
    const nuevaAlerta = this.alertaRepository.create({
      titulo: body.titulo,
      descripcion: body.descripcion,
      usuario_Id: body.usuario_Id,
      tipo: body.tipo || 'info',
      leido: false,
    });
    return await this.alertaRepository.save(nuevaAlerta);
  }

  async marcarComoLeida(id: number) {
    const alerta = await this.gerOneAlerta(id);
    alerta.leido = true;
    return await this.alertaRepository.save(alerta);
  }

  async marcarTodasComoLeidas(usuarioId: number) {
    await this.alertaRepository
      .createQueryBuilder()
      .update(Alerta)
      .set({ leido: true })
      .where('usuario_Id = :usuarioId', { usuarioId })
      .andWhere('leido = :leido', { leido: false })
      .execute();
    
    return { message: 'Todas las alertas han sido marcadas como leídas' };
  }

  async deleteAlerta(id: number) {
    const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id });
    if (!alerta) throw new NotFoundException('Alerta no encontrada.');

    return await this.alertaRepository.remove(alerta);
  }
}