import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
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

@Controller('proveedor')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProveedorController {
  constructor(private readonly proveedorService: ProveedorService) {}
    
  //@Roles('admin')
  //@Get('like/:search')
  //async getAllSearch(@Param('search') search: string) {
   // if (search) return this.proveedorService.searchByName(search);
   // return this.proveedorService.findAll({} as PaginationQueryDto);
 // }

  @Roles('admin','almacen')
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.proveedorService.findAll(paginationQuery);
  }

  @Roles('admin','almacen')
  @Post()
  async createProveedor(@Body() body: CreateProveedor) {
    return await this.proveedorService.create(body);
  }

  @Roles('admin','almacen')
  @Get(':id')
  async getOneProveedor(@Param('id') id: number) {
    return await this.proveedorService.getOne(id);
  }

  @Roles('admin','almacen')
  @Delete(':id')
  async deleteProveedor(@Param('id') id: number) {
    return await this.proveedorService.delete(id);
  }

  @Roles('admin','almacen')
  @Put(':id')
  async updateProveedor(
    @Param('id') id: number,
    @Body() body: UpdateProveedor,
  ) {
    return this.proveedorService.update(id, body);
  }
}
