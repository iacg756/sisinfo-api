import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { UpdateUsuario } from 'src/usuario/entity/dtos/UpdateUsuario.dto';
import { CreateUsuario } from './entity/dtos/CreateUsuario.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';

@Controller('usuario')
export class UsuarioController {
  constructor(private readonly userService: UsuarioService) {}

  //@Get()
  //getAll() {
  //return this.userService.getAll();
  //}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.userService.findAll(paginationQuery);
  }

  @Post()
  async createUser(@Body() body: CreateUsuario) {
    return this.userService.create(body);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() body: UpdateUsuario) {
    return await this.userService.update(id, body);
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: number) {
    return this.userService.delete(id);
  }

  @Get(':id')
  async getById(@Param('id') id:number){
    return await this.userService.findById(id);
  }
}
