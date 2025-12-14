import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { PedidoService } from './pedido.service';
import { CreatePedido } from './entity/dtos/CreatePedido.dto';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { UpdatePedido } from './entity/dtos/UpdatePedido.dto';
import { JwtAuthGuard } from 'src/authentication/jwt-auth.guard';
import { RolesGuard } from 'src/authentication/roles.guard';
import { Roles } from 'src/authentication/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('pedido')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) { }

  @Roles(Role.ADMIN, Role.REPARTIDOR)
  @Get()
  async findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return await this.pedidoService.findAll(paginationQuery);
  }

  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.pedidoService.getOne(id);
  }

  @Get('usuario/:usuario_id')
  async getPedidosUsuario(@Param('usuario_id') usuario_id: number) {
    return await this.pedidoService.getPedidosByUsuario(usuario_id);
  }
  @Roles(Role.ADMIN, Role.REPARTIDOR)
  @Get('repartidor/disponibles')
  async listarDisponibles() {
    return await this.pedidoService.listarPedidosDisponibles();
  }

  @Get('validarcupon/:usuario_id/:codigo_cupon')
  async validarCupon(
    @Param('codigo_cupon') codigo_cupon: string,
    @Param('usuario_id') usuario_id: number,
  ) {
    return await this.pedidoService.validarCupon(codigo_cupon, usuario_id);
  }

  @Post('usuario/:usuario_id')
  async createPedido(
    @Param('usuario_id') usuario_id: number,
    @Body() body: CreatePedido,
  ) {
    if (!usuario_id) throw new BadRequestException('UsuarioId es requerido');
    return await this.pedidoService.createPedido(usuario_id, body);
  }

  @Patch(':pedido_id/editardetalles')
  async editarDetalles(
    @Param('pedido_id') pedido_id: number,
    @Body() body: UpdatePedido,
  ) {
    return await this.pedidoService.updatePedido(pedido_id, body);
  }

  @Put('cancelar/:pedido_id')
  async cancelarPedido(
    @Param('pedido_id') pedido_id: number,
    @Body() body: { motivo: string },
  ) {
    return await this.pedidoService.cancelarPedido(pedido_id, body.motivo);
  }
  @Roles(Role.ADMIN, Role.REPARTIDOR)
  @Post(':pedido_id/tomar/:repartidor_id')
  async tomar(
    @Param('pedido_id') pedido_id: number,
    @Param('repartidor_id') repartidor_id: number,
  ) {
    return await this.pedidoService.tomarPedido(pedido_id, repartidor_id);
  }

  @Roles(Role.ADMIN, Role.REPARTIDOR)
  @Post(':pedido_id/entregado/:repartidor_id')
  async entregado(
    @Param('pedido_id') pedido_id: number,
    @Param('repartidor_id') repartidor_id: number,
  ) {
    return await this.pedidoService.marcarComoEntregado(
      pedido_id,
      repartidor_id,
    );
  }

  @Roles(Role.ADMIN, Role.REPARTIDOR)
  @Post(':pedido_id/retirotienda')
  async finalizarRetiro(@Param('pedido_id') pedido_id: number) {
    return await this.pedidoService.finalizarRetiroEnTienda(pedido_id);
  }


  @Post('anularpedido')
  async anularpedidosnorecogidos() {
    return await this.pedidoService.handleCron();
  }
}
