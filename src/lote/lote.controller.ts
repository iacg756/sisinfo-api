import { Controller, Get, Post,Query } from '@nestjs/common';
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

  @Get('vencidos')
  async getVencidos() {
    return this.loteService.listarLotesVencidos(); 
  }

  @Get('proximos-vencer')
  async getProximosVencer(@Query('diasAntes') diasAntes?: number) {
    return this.loteService.listarLotesProximosVencer(diasAntes || 7);
  }
}