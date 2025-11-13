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

@Controller('proveedor')
export class ProveedorController {
  constructor(private readonly proveedorService: ProveedorService) {}

  @Get('like/:search')
  async getAllSearch(@Param('search') search: string) {
    if (search) return this.proveedorService.searchByName(search);
    return this.proveedorService.findAllPaginated({} as PaginationQueryDto);
  }

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.proveedorService.findAllPaginated(paginationQuery);
  }

  @Post()
  async createProveedor(@Body() body: CreateProveedor) {
    return await this.proveedorService.create(body);
  }

  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.proveedorService.getOne(id);
  }

  @Delete(':id')
  async deleteProveedor(@Param('id') id: number) {
    return await this.proveedorService.delete(id);
  }

  @Put(':id')
  async updateProveedor(
    @Param('id') id: number,
    @Body() body: UpdateProveedor,
  ) {
    return this.proveedorService.update(id, body);
  }
}
