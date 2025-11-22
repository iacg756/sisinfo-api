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
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';

@Controller('lote')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoteController {
  constructor(private readonly loteService: LoteService) { }

  
  @Put('verificar-vencidos')
  async verificarVencidos() {
    return await this.loteService.checkLotesVencidos();
  }

  @Roles('admin')
  @Post()
  async createLote(@Body() body: CreateLote) {
    return await this.loteService.create(body);
  }

  @Roles('admin')
  @Post('procesarvencidos')
  async procesarVencidos() {
    return this.loteService.actualizarVencidos();
  }

  @Roles('admin')
  @Delete(':id')
  async deleteLote(@Param('id') id: number) {
    return await this.loteService.delete(id);
  }

  @Roles('admin')
  @Put(':id')
  async updateLote(@Param('id') id: number, @Body() body: UpdateLote) {
    return await this.loteService.update(id, body);
  }

  // @Roles('admin')
  // @Post('alertas')
  // async generarAlertas() {
  //   return this.loteService.getAlertasProximosAVencimiento();
  // }

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.loteService.findAll(paginationQuery);
  }

  @Get('vencidos')
  async getVencidos() {
    return this.loteService.getLotesVencidos();
  }

  // @Get('proximosvencer')
  // async getProximosVencer(@Query('diasAntes') diasAntes?: string) {
  //   const dias = diasAntes ? parseInt(diasAntes, 10) : 7;
  //   return this.loteService.getLotesProximosaVencer(dias);
  // }
}
