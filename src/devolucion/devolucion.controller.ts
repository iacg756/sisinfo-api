import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { DevolucionService } from './devolucion.service';
import { CreateDevolucion } from './entity/dto/CreateDevolucion.dto';
import { UpdateDevolucion } from './entity/dto/UpdateDevolucion.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';

@Controller('devolucion')
export class DevolucionController {
  constructor(private readonly devolucionService: DevolucionService) {}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.devolucionService.findAll(paginationQuery);
  }

  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.devolucionService.getOne(id);
  }

  @Post()
  async createDevolucion(@Body() body: CreateDevolucion) {
    return await this.devolucionService.create(body);
  }

  @Put(':id')
  async updateDevolucion(
    @Param('id') id: number,
    @Body() body: UpdateDevolucion,
  ) {
    return await this.devolucionService.update(id, body);
  }

  @Delete(':id')
  async deleteDevolucion(@Param('id') id: number) {
    return await this.devolucionService.delete(id);
  }
}