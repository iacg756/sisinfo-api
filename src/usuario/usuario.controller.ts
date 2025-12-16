import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { UpdateUsuario } from 'src/usuario/entity/dtos/UpdateUsuario.dto';
import { CreateUsuario } from './entity/dtos/CreateUsuario.dto';
import { UpdateProfileDto } from './entity/dtos/UpdateProfile.dto';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('usuario')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsuarioController {
  constructor(private readonly userService: UsuarioService) { }

  @Roles(Role.ADMIN)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.userService.findAll(paginationQuery);
  }

  @Get('perfil')
  async getProfile(@Req() req: Request & { user: any }) {
    return await this.userService.findById(req.user.id);
  }

  @Put('perfil')
  async updateProfile(@Req() req: Request & { user: any }, @Body() body: UpdateProfileDto) {
    return await this.userService.update(req.user.id, body);
  }

  @Roles(Role.ADMIN)
  @Post()
  async createUsuario(@Body() body: CreateUsuario) {
    return this.userService.create(body);
  }

  @Roles(Role.ADMIN)
  @Get(':id')
  async getUsuarioById(@Param('id',ParseIntPipe) id: number) {
    return await this.userService.findById(id);
  }
  
  @Roles(Role.ADMIN)
  @Put(':id')
  async updateUsuario(@Param('id',ParseIntPipe) id: number, @Body() body: UpdateUsuario) {
    return await this.userService.update(id, body);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async deleteUsuario(@Param('id',ParseIntPipe) id: number) {
    return this.userService.delete(id);
  }

}
