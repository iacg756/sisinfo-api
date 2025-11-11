import { Controller, Get, Post,Query ,Body} from '@nestjs/common';
import { LoteService } from './lote.service';
import { CreateLote } from './entity/dtos/CreateLote.dto';

@Controller('lote')
export class LoteController {
  constructor(
    private readonly loteService: LoteService
  ) {}

  @Post()
  async createLote(@Body() body:CreateLote){ 
    return await this.loteService.create(body)
  }
  
  @Post('procesarvencidos')
  async procesarlotesvencidos() {
    return this.loteService.actualizarVencidos();
  }

  @Post('alertas')
  async generarAlertas() {
    return this.loteService.AlertasProximosaVencimiento(); 
  }

  @Get()
  async getAll() {
    return this.loteService.getAll();
  }

  @Get('vencidos')
  async getVencidos() {
    return this.loteService.getLotesVencidos(); 
  }

  @Get('proximosvencer')
  async getProximosVencer(@Query('diasAntes') diasAntes?: string) {
    const dias = diasAntes ? parseInt(diasAntes, 10) : 7;
    return this.loteService.getLotesProximosaVencer(dias);
  }

  
}