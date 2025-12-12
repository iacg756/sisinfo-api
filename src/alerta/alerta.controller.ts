import { AlertaService } from './alerta.service';
import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Delete,
  Patch,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { CreateAlerta } from './entity/dtos/CreateAlerta.dto';
import { Alerta } from './entity/alerta.entity';
import { JwtAuthGuard } from 'src/authentication/jwt-auth.guard';

@Controller('alertas')
@UseGuards(JwtAuthGuard)
export class AlertaController {
  constructor(private readonly alertaService: AlertaService) {}

  @Get()
  async getAllAlertas() {
    return await this.alertaService.getAllAlertas();
  }

  @Get('mis-notificaciones')
  async getMisAlertas(@Req() req) {
    const usuarioId = req.user.id;
    return await this.alertaService.getMisAlertas(usuarioId);
  }

  @Get('no-leidas/cantidad')
  async getCantidadNoLeidas(@Req() req) {
    const usuarioId = req.user.id;
    const cantidad = await this.alertaService.getCantidadNoLeidas(usuarioId);
    return { cantidad };
  }

  @Get(':id')
  async getOneAlerta(@Param('id', ParseIntPipe) id: number): Promise<Alerta> {
    return await this.alertaService.gerOneAlerta(id);
  }

  @Post()
  async createAlerta(@Body() body: CreateAlerta) {
    return await this.alertaService.createAlerta(body);
  }

  @Patch(':id/leida')
  async marcarComoLeida(@Param('id', ParseIntPipe) id: number) {
    return await this.alertaService.marcarComoLeida(id);
  }

  @Patch('leer-todas')
  async marcarTodasComoLeidas(@Req() req) {
    const usuarioId = req.user.id;
    return await this.alertaService.marcarTodasComoLeidas(usuarioId);
  }

  @Delete(':id')
  async deleteAlerta(@Param('id', ParseIntPipe) id: number) {
    return await this.alertaService.deleteAlerta(id);
  }
}