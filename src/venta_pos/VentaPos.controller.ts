import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { VentaPosService } from './VentaPos.service';
import { CreateVentaPosDto } from './entity/dto/CreateVentaPos.dto';

@Controller('venta-pos')
export class VentaPosController {
  constructor(private readonly ventaPosService: VentaPosService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createVenta(@Body() createVentaPosDto: CreateVentaPosDto) {
    return this.ventaPosService.create(createVentaPosDto);
  }

  @Get()
  async getAllVentas() {
    return this.ventaPosService.getAll();
  }

  @Get(':id')
  async getVentaById(@Param('id', ParseIntPipe) id: number) {
    return this.ventaPosService.getOne(id);
  }
}