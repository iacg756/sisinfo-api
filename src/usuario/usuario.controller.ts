import { Controller, Delete, Get, Param, Put, Body } from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { UpdateDto } from 'src/authentication/dto/update.dto';

@Controller('usuario')
export class UsuarioController {
  constructor(private readonly userService: UsuarioService) {}

  @Get()
  getAll() {
    return this.userService.getAll();
  }

  //@Post()
  //async createUser(@Body() body: Partial<User>) {

  //return this.userService.create(body);
  //}
  
  @Put(':id')
  async update(@Param("id") id:number,@Body() body:UpdateDto ){
    return await this.userService.update(id,body);
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: number) {
    return this.userService.delete(id);
  }
}
