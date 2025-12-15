import { Controller, Post, Body, Get, Param, Patch, UseGuards, Req, ParseIntPipe } from '@nestjs/common';
import { SoporteService } from './soporte.service';


@Controller('soporte')
export class SoporteController {
    constructor(private readonly soporteService: SoporteService) { }

    // 1. Cliente: Solicitar un chat nuevo
    @Post('solicitar')
    async solicitarSoporte(@Body('cliente_id', ParseIntPipe) clienteId: number) {
        return await this.soporteService.solicitarSoporte(clienteId);
    }

    // 2. Soporte: Ver lista de espera
    @Get('pendientes')
    async obtenerPendientes() {
        return await this.soporteService.obtenerSalasPendientes();
    }

    // 3. Soporte: Tomar un chat
    @Patch('tomar/:sala_id')
    async tomarChat(
        @Param('sala_id', ParseIntPipe) salaId: number,
        @Body('soporte_id', ParseIntPipe) soporteId: number,
    ) {
        return await this.soporteService.tomarChat(salaId, soporteId);
    }

    // 4. General: Ver historial de mensajes de una sala
    @Get('historial/:sala_id')
    async obtenerHistorial(@Param('sala_id', ParseIntPipe) salaId: number) {
        return await this.soporteService.obtenerHistorial(salaId);
    }

    // 5. General: Cerrar chat
    @Patch('cerrar/:sala_id')
    async cerrarChat(@Param('sala_id', ParseIntPipe) salaId: number) {
        return await this.soporteService.cerrarChat(salaId);
    }
}