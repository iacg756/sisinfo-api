import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Put,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { OrdenCompraService } from './orden_compra.service';
import { CreateOrdenCompra } from './entity/dtos/CreateOrdenCompra.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('ordencompra')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdenCompraController {
  constructor(private readonly ordenCompraService: OrdenCompraService) { }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.ordenCompraService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get('reportes')
  async getReporte(
    @Query('proveedorId') proveedorId?: number,
    @Query('ordenId') ordenId?: number
  ) {
    return this.ordenCompraService.obtenerReporte(proveedorId, ordenId);
  } 

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get('resumenproveedores')
  async obtenerResumenProveedores() {
    return this.ordenCompraService.obtenerResumenProveedores();
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Post()
  async createOrdenCompra(@Body() body: CreateOrdenCompra) {
    return await this.ordenCompraService.create(body);
  }
  
  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get(':id')
  async getOrdenCompra(@Param('id',ParseIntPipe) id: number) {
    return await this.ordenCompraService.getOrdenCompra(id);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Put(':id')
  async updateEstadoOrdenCompra(@Param('id',ParseIntPipe) id: number) {
    return await this.ordenCompraService.updateOrdenCompraRecibido(id);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Delete(':id')
  async deleteOrdenCompra(@Param('id',ParseIntPipe) id: number) {
    return await this.ordenCompraService.delete(id);
  }
}
