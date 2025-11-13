
import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
  } from '@nestjs/common';
  import { OrdenCompraService } from './orden_compra.service';
  import { CreateOrdenCompra } from './entity/dtos/CreateOrdenCompra.dto';
  
  @Controller('ordencompra')
  export class OrdenCompraController {
    constructor(private readonly ordenCompraService: OrdenCompraService) {}
  
    @Post()
    async createOrdenCompra(@Body() body: CreateOrdenCompra) {
      return await this.ordenCompraService.createOrdenCompra(body);
    }
  
    @Delete(':id')
    async deleteOrdenCompra(@Param('id') id: number) {
      return await this.ordenCompraService.deleteOrdenCompra(id);
    }

    @Get(':id')
    async getOrdenCompra(@Param('id') id: number) {
      return await this.ordenCompraService.getOrdenCompra(id);
    }

    @Get()
    async getAllOrdenesCompra() {
      return await this.ordenCompraService.getAllOrdenesCompra();
    }

  }
  