import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  ParseIntPipe 
} from '@nestjs/common';
import { CalificacionService } from './calificacion.service';
import { CreateCalificacion } from './entity/dtos/CreateCalificacion.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';

@Controller('calificacion')
export class CalificacionController {
  constructor(private readonly calificacionService: CalificacionService) {}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.calificacionService.findAll(paginationQuery);
  }

  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return await this.calificacionService.getOne(id);
  }

  @Post()
  async createCalificacion(@Body() body: CreateCalificacion) {
    return await this.calificacionService.create(body);
  }
}