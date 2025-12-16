import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  ParseIntPipe,
} from '@nestjs/common';
import { CreateProveedor } from './entity/dtos/CreateProveedor.dto';
import { ProveedorService } from './proveedor.service';
import { UpdateProveedor } from './entity/dtos/UpdateProveedor.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('proveedor')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProveedorController {
  constructor(private readonly proveedorService: ProveedorService) { }

  //@Roles('Admin')
  //@Get('like/:search')
  //async getAllSearch(@Param('search') search: string) {
  // if (search) return this.proveedorService.searchByName(search);
  // return this.proveedorService.findAll({} as PaginationQueryDto);
  // }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.proveedorService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Post()
  async createProveedor(@Body() body: CreateProveedor) {
    return await this.proveedorService.create(body);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Get(':id')
  async getOneProveedor(@Param('id',ParseIntPipe) id: number) {
    return await this.proveedorService.getOne(id);
  }

  @Roles(Role.ADMIN, Role.ALMACEN)
  @Put(':id')
  async updateProveedor(
    @Param('id',ParseIntPipe) id: number,
    @Body() body: UpdateProveedor,
  ) {
    return this.proveedorService.update(id, body);
  }
  
  @Roles(Role.ADMIN, Role.ALMACEN)
  @Delete(':id')
  async deleteProveedor(@Param('id',ParseIntPipe) id: number) {
    return await this.proveedorService.delete(id);
  }

}
