import { Controller, Get, Post, Body, Param, Put,Patch, Delete, BadRequestException } from '@nestjs/common';
import { PedidoService } from './pedido.service';
import { CreatePedido } from './entity/dtos/CreatePedido.dto';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { UpdateEstadoRepartidor } from './entity/dtos/UpdateEstadoRepartidor.dto';

@Controller('pedido')
export class PedidoController {
constructor(private readonly pedidoService: PedidoService) {}

// Crear un pedido para un usuario específico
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
  
  @Put('estado/:pedidoId')
  async updateEstado(@Param('pedidoId') pedidoId: number,@Body('estado') estado: string,
  ) {
    return await this.pedidoService.updateEstado(pedidoId, estado);
  }

  @Put('cancelar/:pedidoId')
  async cancelarPedido(@Param('pedidoId') pedidoId: number) {
    return await this.pedidoService.cancelarPedido(pedidoId);
  }

  @Patch(':id/estado-repartidor')
  async cambiarEstadoRepartidor(@Param('id') id: number,@Body() body: UpdateEstadoRepartidor,) {
    return this.pedidoService.cambiarEstadoPorRepartidor(id, body.estado);
  }


  @Delete(':id')
  borrarPedido(@Param('id') pedidoId: number) {
    return this.pedidoService.borrarPedido(pedidoId);
  }
}
