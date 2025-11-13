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
import { CreateCategoria } from './entity/dtos/CreateCategoria.dto';
import { CategoriaService } from './categoria.service';
import { UpdateCategoriaDto } from './entity/dtos/UpdateCategoria.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';

@Controller('categoria')
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) {}

  @Get('like/:search')
  async getAllSearch(@Param('search') search: string) {
    if (search) return this.categoriaService.searchByName(search);
    return this.categoriaService.getAll();
  }

  //@Get()
  //async getAll(){
  //  return await this.categoriaService.getAll();
  //}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.categoriaService.findAll(paginationQuery);
  }

  @Post()
  async createCategoria(@Body() body: CreateCategoria) {
    return await this.categoriaService.create(body);
  }

  @Delete(':id')
  async deleteCategoria(@Param('id') id: number) {
    return await this.categoriaService.delete(id);
  }

  @Put(':id')
  async updateCategoria(
    @Param('id') id: number,
    @Body() body: UpdateCategoriaDto,
  ) {
    return this.categoriaService.update(id, body);
  }

  //@Get (':id/productos')
  //async getProducts(@Param('id')id:number){
  //    return this.categoriaService.getProductsByCategoria(id);
  //}

  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.categoriaService.getOne(id);
  }
}
