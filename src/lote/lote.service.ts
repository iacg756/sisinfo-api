import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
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
        where:{fechaVencimiento:LessThan(hoy),estaVencido:false},
        relations:['producto'],
    });

    for (const lote of lotes){
        lote.estaVencido=true;
        await this.loteRepository.save(lote);
    }

    return {message:`${lotes.length} lotes marcados como vencidos`, lotes };
 }

 async generarAlertasVencimiento(diasAntes=7){
    const limite =new Date();
    limite.setDate(limite.getDate()+diasAntes);

    const lotes= await this.loteRepository.find({
        where:{fechaVencimiento:LessThan(limite),estaVencido:false},
        relations:['producto'],
    });

    const lotesConAlerta=lotes.map((lote)=>({
        ...lote,
        alerta: 'por vencer',
    }));
    return { message: `${lotes.length} lotes próximos a vencer`, lotes: lotesConAlerta };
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
    const limite = new Date();
    limite.setDate(limite.getDate() + diasAntes);

    return this.loteRepository.find({
      where: {fechaVencimiento: LessThan(limite),estaVencido: false,},
      relations: ['producto'],
    });
  }
}
