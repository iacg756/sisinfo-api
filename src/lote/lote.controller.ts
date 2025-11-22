import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import { LoteService } from './lote.service';
import { CreateLote } from './entity/dtos/CreateLote.dto';
import { UpdateLote } from './entity/dtos/UpdateLote.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';

@Controller('lote')
export class LoteController {
  constructor(private readonly loteService: LoteService) { }

  @Put('verificar-vencidos')
  async checkCreateLote() {
    return await this.loteService.checkLotesVencidos();
  }

  @Post()
  async createLote(@Body() body: CreateLote) {
    return await this.loteService.create(body);
  }

  @Post('procesarvencidos')
  async procesarlotesvencidos() {
    return this.loteService.actualizarVencidos();
  }

  @Delete(':id')
  async deleteLote(@Param('id') id: number) {
    return await this.loteService.deleteLote(id);
  }

  @Put(':id')
  async updateLote(@Param('id') id: number, @Body() body: UpdateLote) {
    return await this.loteService.updateLote(id, body);
  }

  @Post('alertas')
  async generarAlertas() {
    return this.loteService.AlertasProximosaVencimiento();
  }

  //@Get()
  //async getAll() {
  //return this.loteService.getAll();
  //}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.loteService.findAll(paginationQuery);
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
