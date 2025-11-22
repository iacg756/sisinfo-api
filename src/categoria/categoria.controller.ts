import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { CreateCategoria } from './entity/dtos/CreateCategoria.dto';
import { CategoriaService } from './categoria.service';
import { UpdateCategoriaDto } from './entity/dtos/UpdateCategoria.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';

@Controller('categoria')
@UseGuards(JwtAuthGuard,RolesGuard)
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) {}

  @Roles('admin')
  @Get('like/:search')
  async getAllSearch(@Param('search') search: string) {
    if (search) return this.categoriaService.searchByName(search);
    return this.categoriaService.getAll();
  }

  @Roles('admin','almacen')
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.categoriaService.findAll(paginationQuery);
  }

  @Roles('admin')
  @Post()
  async createCategoria(@Body() body: CreateCategoria) {
    return await this.categoriaService.create(body);
  }

  @Roles('admin')
  @Delete(':id')
  async deleteCategoria(@Param('id') id: number) {
    return await this.categoriaService.delete(id);
  }

  @Roles('admin')
  @Put(':id')
  async updateCategoria(
    @Param('id') id: number,
    @Body() body: UpdateCategoriaDto,
  ) {
    return this.categoriaService.update(id, body);
  }

  @Roles('admin')
  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.categoriaService.getOne(id);
  }
}
