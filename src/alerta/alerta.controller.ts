import { 
  Controller, 
  Get, 
  Param, 
  Post, 
  Body, 
  Delete, 
  UseGuards,
  Req,
  ParseIntPipe,
} from "@nestjs/common";
import { AlertaService } from "./alerta.service";
import { CreateAlerta } from "./entity/dtos/CreateAlerta.dto";
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from "src/authentication/roles.decorator";
import { Role } from "src/common/enums/role.enum";

@Controller('alertas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AlertaController {
  constructor(private readonly alertaService: AlertaService) { }

  @Roles(Role.ADMIN )
  @Get()
  async getAllAlertas() {
    return await this.alertaService.getAllAlertas();
  }

  @Roles(Role.ADMIN ,Role.ALMACEN)
  @Get('mis-alertas')
  getMisAlertas(@Req() req: Request & { user: any }) {
    return this.alertaService.getAlertaByUsuario(req.user.id);
  }

  @Roles(Role.ADMIN ,Role.ALMACEN)
  @Get(':id')
  async getOneAlerta(
    @Param('id',ParseIntPipe) id: number,
    @Req() req: Request & { user: any }
  ){
    return await this.alertaService.getOneAlerta(id,req.user.id,req.user.role);
  }

  @Roles(Role.ADMIN )
  @Post()
  async createAlerta(
    @Body() body: CreateAlerta, 
    @Req() req: Request & { user: any }
  ) {
    return await this.alertaService.createAlerta(body, req.user.id,req.user.role);
  }

  @Roles(Role.ADMIN )
  @Delete(':id')
  async deleteAlerta(
    @Param('id',ParseIntPipe) id: number, 
    @Req() req: Request & { user: any }
) {
    return await this.alertaService.deleteAlerta(id, req.user.role);
  }
}