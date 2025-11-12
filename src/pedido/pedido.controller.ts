// pedido.controller.ts
import { Controller, Patch, Param, Body, NotFoundException } from '@nestjs/common';
import { PedidoService } from './pedido.service';

@Controller('pedidos')
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  // PATCH /pedidos/:id/aplicar-cupon
  @Patch(':id/aplicar-cupon')
  async aplicarCupon(@Param('id') pedidoId: number,@Body('codigo') codigo: string,) {   
    return await this.pedidoService.aplicarCuponAlPedido(pedidoId, codigo);
  }
}
