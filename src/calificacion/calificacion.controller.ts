import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CalificacionService } from './calificacion.service';
import { CreateCalificacion } from './entity/dtos/CreateCalificacion.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { JwtAuthGuard } from 'src/authentication/jwt-auth.guard';
import { RolesGuard } from 'src/authentication/roles.guard';
import { Roles } from 'src/authentication/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('calificacion')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CalificacionController {
  constructor(private readonly calificacionService: CalificacionService) {}

  @Roles(Role.ADMIN, Role.CLIENTE)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.calificacionService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN, Role.CLIENTE)
  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return await this.calificacionService.getOne(id);
  }

  @Roles(Role.CLIENTE)
  @Post()
  async createCalificacion(
    @Body() body: CreateCalificacion, 
    @Req() req: Request & { user: any }
  ) {
    const clienteId = req.user.id; 
    return await this.calificacionService.create(body, clienteId);
  }
}