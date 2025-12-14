import { Controller, Get,UseGuards } from '@nestjs/common';
import { ZonaGeograficaService } from './zona_geografica.service';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('zona-geografica')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ZonaGeograficaController {
  constructor(private readonly zonaService: ZonaGeograficaService) { }

  @Roles(Role.CLIENTE, Role.ADMIN, Role.VENTAS)
  @Get()
  async findAll() {
    return await this.zonaService.findAll();
  }
}
