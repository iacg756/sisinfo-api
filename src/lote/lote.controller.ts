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
import { Role } from '../common/enums/role.enum';

@Controller('lote')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoteController {
  constructor(private readonly loteService: LoteService) { }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Put('verificar-vencidos')
  async verificarVencidos() {
    return await this.loteService.checkLotesVencidos();
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Post()
  async createLote(@Body() body: CreateLote) {
    return await this.loteService.create(body);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Post('procesarvencidos')
  async procesarVencidos() {
    return this.loteService.actualizarVencidos();
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Delete(':id')
  async deleteLote(@Param('id') id: number) {
    return await this.loteService.delete(id);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Put(':id')
  async updateLote(@Param('id') id: number, @Body() body: UpdateLote) {
    return await this.loteService.update(id, body);
  }

  // @Roles('Admin')
  // @Post('alertas')
  // async generarAlertas() {
  //   return this.loteService.getAlertasProximosAVencimiento();
  // }
  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.loteService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get('vencidos')
  async getVencidos() {
    return this.loteService.getLotesVencidos();
  }

  // @Get('proximosvencer')
  // async getProximosVencer(@Query('diasAntes') diasAntes?: string) {
  //   const dias = diasAntes ? parseInt(diasAntes, 10) : 7;
  //   return this.loteService.getLotesProximosaVencer(dias);
  // }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get('reporte')
  async reporteLote() {
    return this.loteService.reporteCompletoLotes(); 
  }

}
