import { 
  Controller, 
  Get, 
  Param, 
  Post, 
  Body, 
  Delete, 
  UseGuards
} from "@nestjs/common";
import { AlertaService } from "./alerta.service";
import { CreateAlerta } from "./entity/dtos/CreateAlerta.dto";
import { Alerta } from "./entity/alerta.entity";
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from "src/authentication/roles.decorator";
import { Role } from "src/common/enums/role.enum";

@Controller('alertas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AlertaController {
  constructor(private readonly alertaService: AlertaService) { }

  @Roles(Role.ADMIN ,Role.ALMACEN)
  @Get()
  async getAllAlertas() {
    return await this.alertaService.getAllAlertas();
  }

  @Roles(Role.ADMIN ,Role.ALMACEN)
  @Get('usuario/:id')
  async getAlertaByUser(@Param('id') id: number) {
    return await this.alertaService.getAlertaByUsuario(id);
  }

  @Roles(Role.ADMIN ,Role.ALMACEN)
  @Get(':id')
  async getOneAlerta(@Param('id') id: number): Promise<Alerta> {
    return await this.alertaService.getOneAlerta(id);
  }

  @Roles(Role.ADMIN )
  @Post()
  async createAlerta(@Body() body: CreateAlerta) {
    return await this.alertaService.createAlerta(body);
  }

  @Roles(Role.ADMIN )
  @Delete(':id')
  async deleteAlerta(@Param('id') id: number) {
    return await this.alertaService.deleteAlerta(id);
  }
}