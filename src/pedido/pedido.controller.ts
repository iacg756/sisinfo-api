import { Controller, Get, Post, Body, Param, Put,Patch, Delete, BadRequestException } from '@nestjs/common';
import { PedidoService } from './pedido.service';
import { CreatePedido } from './entity/dtos/CreatePedido.dto';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { UpdateEstadoRepartidor } from './entity/dtos/UpdateEstadoRepartidor.dto';
import { UpdatePedido } from './entity/dtos/UpdatePedido.dto';

@Controller('pedido')
export class PedidoController {
constructor(private readonly pedidoService: PedidoService) {}

  @Post('usuario/:usuarioId')
  async createPedido(@Param('usuarioId') usuarioId: number,@Body() body: CreatePedido,) {
    if (!usuarioId) throw new BadRequestException('UsuarioId es requerido');
    return await this.pedidoService.createPedido(usuarioId, body);
  }

  @Get()
  async findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return await this.pedidoService.findAll(paginationQuery);
  }

  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.pedidoService.getOne(id);
  }

  @Get('usuario/:usuarioId')
  async getPedidosUsuario(@Param('usuarioId') usuarioId: number) {
    return await this.pedidoService.getPedidosByUsuario(usuarioId);
  }

  @Put('cancelar/:pedidoId')
  async cancelarPedido(@Param('pedidoId') pedidoId: number) {
    return await this.pedidoService.cancelarPedido(pedidoId);
  }

  @Delete(':id')
  borrarPedido(@Param('id') pedidoId: number) {
    return this.pedidoService.borrarPedido(pedidoId);
  }

  @Patch(':pedidoId/editardetalles')
  async editarDetalles(@Param('pedidoId') pedidoId: number,@Body() body: UpdatePedido) {
    return await this.pedidoService.updatePedido(pedidoId, body);
  }

  @Get('repartidor/disponibles')
  async listarDisponibles() {
    return await this.pedidoService.listarPedidosDisponibles(); 
  }

  @Post(':pedidoId/tomar/:repartidorId')
  async tomar(@Param('pedidoId') pedidoId: number,@Param('repartidorId') repartidorId: number,) {
    return await this.pedidoService.tomarPedido(pedidoId, repartidorId);
  }

  @Post(':pedidoId/entregado/:repartidorId')
  async entregar(@Param('pedidoId') pedidoId: number,@Param('repartidorId') repartidorId: number,) {
    return await this.pedidoService.marcarComoEntregado(pedidoId, repartidorId);
  }

}
