import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository,Between } from 'typeorm';
import { Producto } from '../producto/entity/producto.entity';
import { Lote } from './entity/lote.entity';
import { loadEnvFile } from 'process';
@Injectable()
export class LoteService {
  constructor(
    @InjectRepository(Lote)
    private loteRepository: Repository<Lote>,
  ) {}

 async actualizarVencidos(){
    const hoy =new Date();
    const lotes= await this.loteRepository.find({
        where:{estaVencido:false},
    });

    const lotesVencidos: Lote[] = [];
    for(const lote of lotes){
        const fechaVenc = new Date(lote.fechaVencimiento);
        if(fechaVenc<=hoy){
            lote.estaVencido=true;
            lote.cantidadVencida=lote.cantidad;//guardamos la cantidad vencida
            lote.cantidad=0;//excluye del stock vendible
            await this.loteRepository.save(lote);
            lotesVencidos.push(lote);
        }
    }
    return {message:`${lotesVencidos.length} lotes marcados como vencidos`, lotesVencidos };
 }

 async AlertasProximosaVencimiento(){
    const hoy = new Date();
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() + 7);


    const lotes = await this.loteRepository.find({
      where: {
        fechaVencimiento: Between(hoy,fechaLimite),
        estaVencido: false,
      },
      relations: ['producto'],
    });

    return {
      message: `${lotes.length} lotes próximos a vencer`,lotes,
    };
 }

  async getAll() {
    const lotes = await this.loteRepository.find({ relations: ['producto'] });
    return lotes;
 }

 async getLotesVencidos(){
    return this.loteRepository.find({
      where: { estaVencido: true },
      relations: ['producto'],
    });
 }
  async getLotesProximosaVencer(diasAntes = 7) {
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
