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
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';

@Controller('usuario')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsuarioController {
  constructor(private readonly userService: UsuarioService) {}

  @Roles('admin')
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.userService.findAll(paginationQuery);
  }
  
  @Roles('admin')
  @Post()
  async createUsuario(@Body() body: CreateUsuario) {
    return this.userService.create(body);
  }

  @Roles('admin')
  @Put(':id')
  async updateUsuario(@Param('id') id: number, @Body() body: UpdateUsuario) {
    return await this.userService.update(id, body);
  }

  @Roles('admin')
  @Delete(':id')
  async deleteUsuario(@Param('id') id: number) {
    return this.userService.delete(id);
  }

  @Roles('admin')
  @Get(':id')
  async getUsuarioById(@Param('id') id:number){
    return await this.userService.findById(id);
  }
}
