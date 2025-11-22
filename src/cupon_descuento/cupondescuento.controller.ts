import { Controller,Get,Post, Body, Param, Delete, Put, Query} from '@nestjs/common';
import { CreateCuponDescuento } from './entity/dtos/CreateCuponDescuento.dto'; 
import { CuponDescuentoService } from './cupondescuento.service'; 
import { UpdateCuponDescuento } from './entity/dtos/UpdateCuponDescuento.dto'; 
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';


@Controller('cupones')
@UseGuards(JwtAuthGuard,RolesGuard)
export class CuponDescuentoController {
  constructor(private readonly cuponService: CuponDescuentoService) {}

  @Roles('admin')
  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.cuponService.findAll(paginationQuery);
  }
  
  @Roles('admin')
  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.cuponService.getOne(id);
  }

  @Roles('admin')
  @Get('codigo/:codigo')
  async getOneCodigo(@Param('codigo') codigo: string) {
    return await this.cuponService.getByCodigo(codigo);
  }

  @Roles('admin')
  @Post()
  async createCupon(@Body() body: CreateCuponDescuento) {
    return await this.cuponService.create(body);
  }

  @Roles('admin')
  @Put(':id')
  async updateCupon(@Param('id') id: number, @Body() body: UpdateCuponDescuento) {
    return await this.cuponService.update(id, body);
  }

  @Roles('admin')
  @Delete(':id')
  async deleteCupon(@Param('id') id: number) {
    return await this.cuponService.delete(id);
  }

  //HU-F08
  @Roles('admin')
  @Post('aplicarcupon')
  async mostrardescuentoaplicado(@Body()body:{codigo:string;total:number}){
    const {codigo,total}=body;
    return await this.cuponService.mostrardescuentoaplicado(codigo,total);
  }
}
