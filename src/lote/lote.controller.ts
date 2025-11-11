import { Controller, Get, Post,Query } from '@nestjs/common';
import { LoteService } from './lote.service';

@Controller('lotes')
export class LoteController {
  constructor(
    private readonly loteService: LoteService
  ) {}

  @Post('procesar-vencidos')//marca vencidos
  async procesarlotesvencidos() {
    return this.loteService.procesarProductosVencidos();
  }

  @Post('alertas')// genera alertas proximos a vencer
  async generarAlertas() {
    return this.loteService.generarAlertasVencimiento(); 
  }

  @Get()//todos los lotes
  async getAll() {
    return this.loteService.getAll();
  }

  @Get('vencidos')//lotes vencidos
  async getVencidos() {
    return this.loteService.listarLotesVencidos(); 
  }

  @Get('proximos-vencer')//lotes proximos a vencer
  async getProximosVencer(@Query('diasAntes') diasAntes?: string) {
    const dias = diasAntes ? parseInt(diasAntes, 10) : 7;
    return this.loteService.listarLotesProximosVencer(dias);
  }
}