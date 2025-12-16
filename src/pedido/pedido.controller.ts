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
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { PedidoService } from './pedido.service';
import { CreatePedido } from './entity/dtos/CreatePedido.dto';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { FilterQuery } from '../common/decorators/filter-query.decorator';
import { UpdatePedido } from './entity/dtos/UpdatePedido.dto';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('pedido')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) { }

  @Roles(Role.ADMIN,Role.VENTAS,Role.ALMACEN)
  @Get()
  async findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return await this.pedidoService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN,Role.VENTAS,Role.ALMACEN,Role.REPARTIDOR)
  @Get(':id')
  async getOne(@Param('id',ParseIntPipe) id: number) {
    return await this.pedidoService.getOne(id);
  }

  @Roles(Role.CLIENTE,Role.ADMIN)
  @Get('mis-pedidos')
  async getPedidosByUsuario(@Req() req: Request & { user: any }) {
    const usuario_id = req.user.id;
    return await this.pedidoService.getPedidosByUsuario(usuario_id);
  }

  @Roles(Role.REPARTIDOR)
  @Get('repartidor/disponibles')
  async listDisponibles() {
    return await this.pedidoService.listPedidosDisponibles();
  }

  @Roles(Role.CLIENTE)
  @Get('validarcupon/:codigo_cupon')
  async validateCupon(
    @Param('codigo_cupon') codigo_cupon: string,
     @Req() req: Request & { user: any }
  ) {
    const usuario_id = req.user.id;
    return await this.pedidoService.validateCupon(codigo_cupon, usuario_id);
  }

  @Roles(Role.CLIENTE)
  @Post()
  async createPedido(
    @Req() req: Request & { user: any },
    @Body() body: CreatePedido
  ) {
    const usuario_id = req.user.id;
    return await this.pedidoService.createPedido(usuario_id, body);
  }

  @Roles(Role.CLIENTE,Role.ADMIN)
  @Patch(':pedido_id/editardetalles')
  async updateDetalles(
    @Param('pedido_id',ParseIntPipe) pedido_id: number,
    @Body() body: UpdatePedido,
  ) {
    return await this.pedidoService.updatePedido(pedido_id, body);
  }

  @Roles(Role.CLIENTE,Role.ADMIN)
  @Put('cancelar/:pedido_id')
  async cancelPedido(
    @Param('pedido_id',ParseIntPipe) pedido_id: number,
    @Body() body: { motivo: string },
  ) {
    return await this.pedidoService.cancelPedido(pedido_id, body.motivo);
  }

  @Roles(Role.REPARTIDOR)
  @Post(':pedido_id/tomar')
  async takePedido(
    @Param('pedido_id',ParseIntPipe) pedido_id: number,
    @Req() req: Request & { user: any }
  ) {
    const repartidor_id = req.user.id;
    return await this.pedidoService.takePedido(pedido_id, repartidor_id);
  }

  @Roles(Role.REPARTIDOR)
  @Post(':pedido_id/entregado')
  async markAsDelivered(
    @Param('pedido_id',ParseIntPipe) pedido_id: number,
    @Req() req: Request & { user: any }
  ) {
    const repartidor_id = req.user.id;
    return await this.pedidoService.markAsDelivered(pedido_id,repartidor_id,);
  }

  @Roles(Role.VENTAS)
  @Post(':pedido_id/retirotienda')
  async finalizePickup(@Param('pedido_id',ParseIntPipe) pedido_id: number) {
    return await this.pedidoService.finalizeInStorePickup(pedido_id);
  }

  @Roles(Role.ADMIN)
  @Post('anularpedido')
  async cancelUncollectedPedidos() {
    return await this.pedidoService.cancelUncollectedPedidos();
  }
}
