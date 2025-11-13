import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  ParseIntPipe,
} from '@nestjs/common';
import { VentaPosService } from './VentaPos.service';
import { CreateVentaPosDto } from './entity/dto/CreateVentaPos.dto';
import { UpdateVentaPosDto } from './entity/dto/UpdateVentaPos.dto';

@Controller('venta_pos')
export class VentaPosController {
  constructor(private readonly ventaPosService: VentaPosService) {}

  @Get()
  async getAll() {
    return await this.ventaPosService.getAll();
  }

  @Get('like/:search')
  async getAllSearch(@Param('search') search: string) {
    if (search) return this.ventaPosService.searchByName(search);
    return this.ventaPosService.getAll();
  }

  @Post()
  async createVentaPos(@Body() body: CreateVentaPosDto) {
    return await this.ventaPosService.create(body);
  }

  @Delete(':id')
  async deleteVentaPos(@Param('id', ParseIntPipe) id: number) {
    return await this.ventaPosService.delete(id);
  }

  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return await this.ventaPosService.getOne(id);
  }

  @Put(':id')
  async updateVentaPos(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateVentaPosDto,
  ) {
    return await this.ventaPosService.update(id, body);
  }
}