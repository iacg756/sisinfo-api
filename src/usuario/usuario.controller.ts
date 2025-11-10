import { Controller, Delete, Get, Param, Put, Body,Post } from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { UpdateUsuario } from 'src/usuario/entity/dtos/UpdateUsuario.dto';
import { CreateUsuario } from './entity/dtos/CreateUsuario.dto';

@Controller('usuario')
export class UsuarioController {
  constructor(private readonly userService: UsuarioService) {}

  @Get()
  getAll() {
    return this.userService.getAll();
  }

  @Post()
  async createUser(@Body() body: CreateUsuario) {
    return this.userService.create(body);
  }
  
  @Put(':id')
  async update(@Param("id") id:number,@Body() body:UpdateUsuario){
    return await this.userService.update(id,body);
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: number) {
    return this.userService.delete(id);
  }
}
