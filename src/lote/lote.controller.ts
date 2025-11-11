import { Controller, Get, Post,Query ,Body} from '@nestjs/common';
import { LoteService } from './lote.service';
import { CreateLoteDto } from './entity/dtos/CreateLote.dto';

@Controller('lotes')
export class LoteController {
  constructor(
    private readonly loteService: LoteService
  ) {}

  @Post('crearlote')
  async createLote(@Body() body:CreateLoteDto){ 
    return await this.loteService.create(body)
  }
  
  @Post('procesarvencidos')//marca vencidos
  async procesarlotesvencidos() {
    return this.loteService.actualizarVencidos();
  }

  @Post('alertas')// genera alertas proximos a vencer en 7 dias
  async generarAlertas() {
    return this.loteService.AlertasProximosaVencimiento(); 
  }

  @Get()//todos los lotes
  async getAll() {
    return this.loteService.getAll();
  }

  @Get('vencidos')//lotes vencidos
  async getVencidos() {
    return this.loteService.getLotesVencidos(); 
  }

  @Get('proximosvencer')//lotes proximos a vencer
  async getProximosVencer(@Query('diasAntes') diasAntes?: string) {
    const dias = diasAntes ? parseInt(diasAntes, 10) : 7;
    return this.loteService.getLotesProximosaVencer(dias);
  }

  
}
