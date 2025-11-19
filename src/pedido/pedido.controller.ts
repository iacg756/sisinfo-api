import { Controller, Get, Post, Body, Param, Put, Query, BadRequestException } from '@nestjs/common';
import { PedidoService } from './pedido.service';
import { CreatePedido } from './entity/dtos/CreatePedido.dto';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';

@Controller('pedido')
export class PedidoController {
constructor(private readonly pedidoService: PedidoService) {}

// Crear un pedido para un usuario específico
 @Post('usuario/:usuarioId')
 async createPedido(@Param('usuarioId') usuarioId: number,@Body() body: CreatePedido,) {
    if (!usuarioId) throw new BadRequestException('UsuarioId es requerido');
    return await this.pedidoService.createPedido(usuarioId, body);
 }
}
