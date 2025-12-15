import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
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
import { Role } from '../common/enums/role.enum';
import { Public } from '../authentication/public.decorator';

@Controller('categoria')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) { }

  @Public()
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.categoriaService.findAll(paginationQuery);
  }

  @Public()
  @Get('like/:search')
  async getAllSearch(@Param('search') search: string) {
    if (search) return this.categoriaService.searchByName(search);
    return this.categoriaService.getAll();
  }

  @Roles(Role.ADMIN)
  @Post()
  async createCategoria(@Body() body: CreateCategoria) {
    return await this.categoriaService.create(body);
  }

  @Public()
  @Get(':id')
  async getOne(@Param('id',ParseIntPipe) id: number) {
    return await this.categoriaService.getOne(id);
  }
    
  @Roles(Role.ADMIN)
  @Put(':id')
  async updateCategoria(
    @Param('id',ParseIntPipe) id: number,
    @Body() body: UpdateCategoriaDto,
  ) {
    return this.categoriaService.update(id, body);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async deleteCategoria(@Param('id',ParseIntPipe) id: number) {
    return await this.categoriaService.delete(id);
  }
}
