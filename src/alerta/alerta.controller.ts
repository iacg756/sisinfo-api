import { AlertaService } from "./alerta.service";
import { Controller, Get, Param, Post, Body, Delete } from "@nestjs/common";
import { CreateAlerta } from "./entity/dtos/CreateAlerta.dto";
import { Alerta } from "./entity/alerta.entity";

@Controller('alertas')
export class AlertaController {
    constructor(private readonly alertaService: AlertaService) { }

    @Get()
    async getAllAlertas() {
        return await this.alertaService.getAllAlertas();
    }

    @Get('usuario/:id')
    async getAlertaByUser(@Param('id') id: number) {
        return await this.alertaService.getAlertaByUser(id);
    }

    @Get(':id')
    async getOneAlerta(@Param('id') id: number): Promise<Alerta> {
        return await this.alertaService.getOneAlerta(id);
    }

    @Post()
    async createAlerta(@Body() body: CreateAlerta) {
        return await this.alertaService.createAlerta(body);
    }

    @Delete(':id')
    async deleteAlerta(@Param('id') id: number) {
        return await this.alertaService.deleteAlerta(id);
    }
}