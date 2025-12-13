import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { VentaPosService } from './VentaPos.service';
import { CreateVentaPosDto } from './entity/dto/CreateVentaPos.dto';
import { UpdateVentaPosDto } from './entity/dto/UpdateVentaPos.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('venta_pos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VentaPosController {
  constructor(private readonly ventaPosService: VentaPosService) { }

  @Roles(Role.ADMIN, Role.VENTAS)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.ventaPosService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN, Role.VENTAS)
  @Get('like/:search')
  async getAllSearch(@Param('search') search: string) {
    if (search) return this.ventaPosService.searchByName(search);
    return this.ventaPosService.getAll();
  }

  @Roles(Role.ADMIN, Role.VENTAS)
  @Post()
  async createVentaPos(@Req() req, @Body() body: CreateVentaPosDto) {
    body.vendedor_id = req.user.id;
    return await this.ventaPosService.create(body);
  }

  @Roles(Role.ADMIN, Role.VENTAS)
  @Delete(':id')
  async deleteVentaPos(@Param('id', ParseIntPipe) id: number) {
    return await this.ventaPosService.delete(id);
  }

  @Roles(Role.ADMIN, Role.VENTAS)
  @Get(':id')
  async getOneVentaPos(@Param('id', ParseIntPipe) id: number) {
    return await this.ventaPosService.getOne(id);
  }

  @Roles(Role.ADMIN, Role.VENTAS, Role.VENTAS)
  @Put(':id')
  async updateVentaPos(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateVentaPosDto,
  ) {
    return await this.ventaPosService.update(id, body);
  }


  @Roles(Role.ADMIN, Role.VENTAS)
  @Get('reporte/general')
  async get_reporte_completo() {
    return await this.ventaPosService.reporteCompletoVentas();
  }
}