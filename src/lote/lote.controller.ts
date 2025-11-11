import { Controller, Get, Post } from '@nestjs/common';
import { LoteService } from './lote.service';

@Controller('lotes')
export class LoteController {
  constructor(private readonly loteService: LoteService) {}

  @Post('procesar-vencidos')
  async postlotesvencidos() {
    return this.loteService.procesarProductosVencidos();
  }
  @Post('alertas')
  async postgenerarAlertas() {
    return this.loteService.generarAlertasVencimiento(7); // 7 días antes
  }

  @Get()
  async getAll() {
    return this.loteService.getAll();
  }
}