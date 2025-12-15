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
import { CreateCuponDescuento } from './entity/dtos/CreateCuponDescuento.dto';
import { CuponDescuentoService } from './cupondescuento.service';
import { UpdateCuponDescuento } from './entity/dtos/UpdateCuponDescuento.dto';
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('cupones')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CuponDescuentoController {
  constructor(private readonly cuponService: CuponDescuentoService) { }

  @Roles(Role.ADMIN)
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.cuponService.findAll(paginationQuery);
  }

  @Roles(Role.ADMIN)
  @Get(':id')
  async getOne(@Param('id',ParseIntPipe) id: number) {
    return await this.cuponService.getOne(id);
  }

  @Roles(Role.ADMIN)
  @Get('codigo/:codigo')
  async getOneCodigo(@Param('codigo') codigo: string) {
    return await this.cuponService.getByCodigo(codigo);
  }

  @Roles(Role.ADMIN)
  @Post()
  async createCupon(@Body() body: CreateCuponDescuento) {
    return await this.cuponService.create(body);
  }

  @Roles(Role.ADMIN)
  @Put(':id')
  async updateCupon(@Param('id',ParseIntPipe) id: number, @Body() body: UpdateCuponDescuento) {
    return await this.cuponService.update(id, body);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async deleteCupon(@Param('id',ParseIntPipe) id: number) {
    return await this.cuponService.delete(id);
  }

  @Roles(Role.ADMIN,Role.CLIENTE,Role.VENTAS)
  @Post('aplicarcupon')
  async calculateCuponDiscount(@Body() body: { codigo: string; total: number }) {
    const { codigo, total } = body;
    return await this.cuponService.calculateCuponDiscount(codigo, total);
  }
}
