import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository,Between } from 'typeorm';
import { Producto } from '../producto/entity/producto.entity';
import { Lote } from './entity/lote.entity';
@Injectable()
export class LoteService {
  constructor(
    @InjectRepository(Lote)
    private loteRepository: Repository<Lote>,
  ) {}

 async procesarProductosVencidos(){
    const hoy =new Date();
    const lotes= await this.loteRepository.find({
        where:{
            fechaVencimiento:LessThan(hoy),
            estaVencido:false
        },
        relations:['producto'],
    });

    if (lotes.length > 0) {
      lotes.forEach(lote => {
        lote.estaVencido = true;
        lote.stockVencido=true;
    });
    await this.loteRepository.save(lotes); 
    }

    return {message:`${lotes.length} lotes marcados como vencidos`, lotes };
 }

 async generarAlertasVencimiento(diasAntes=7){
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() + diasAntes);

    const lotes = await this.loteRepository.find({
      where: {
        fechaVencimiento: LessThan(fechaLimite),
        estaVencido: false,
        alertaGenerada: false,
      },
      relations: ['producto'],
    });

    if (lotes.length > 0) {
      lotes.forEach(lote => (lote.alertaGenerada = true));
      await this.loteRepository.save(lotes); // batch update
      // Aquí se podrían enviar emails o logs de alerta
    }
    return {
      message: `${lotes.length} lotes próximos a vencer`,lotes,
    };
 }

  async getAll() {
    const lotes = await this.loteRepository.find({ relations: ['producto'] });
    return lotes;
 }

 async listarLotesVencidos(){
    return this.loteRepository.find({
      where: { estaVencido: true },
      relations: ['producto'],
    });
 }
  async listarLotesProximosVencer(diasAntes = 7) {
    const hoy = new Date();
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() + diasAntes);

    const lotes = await this.loteRepository.find({
      where: {
        fechaVencimiento: LessThan(fechaLimite),
        estaVencido: false,
      },
      relations: ['producto'],
    });
    // Agregar los días restantes a cada lote
    const MS_POR_DIA = 1000 * 60 * 60 * 24;
    const lotesConDias = lotes.map(lote => ({
      ...lote,
      diasRestantes: Math.ceil((lote.fechaVencimiento.getTime() - hoy.getTime()) / MS_POR_DIA),
    }));

    return {
      message: `${lotes.length} lotes próximos a vencer`,
      lotes:lotesConDias,
    };
  }
}
