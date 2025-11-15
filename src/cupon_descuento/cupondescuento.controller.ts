import { Controller,Get,Post, Body, Param, Delete, Put, Query} from '@nestjs/common';
import { CreateCuponDescuento } from './entity/dtos/CreateCuponDescuento.dto'; 
import { CuponDescuentoService } from './cupondescuento.service'; 
import { UpdateCuponDescuento } from './entity/dtos/UpdateCuponDescuento.dto'; 
import { FilterQuery } from 'src/common/decorators/filter-query.decorator';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';


@Controller('cupones')
export class CuponDescuentoController {
  constructor(private readonly cuponService: CuponDescuentoService) {}

  @Get()
  findAll(@FilterQuery() paginationQuery: PaginationQueryDto) {
    return this.cuponService.findAll(paginationQuery);
  }
  
  @Get(':id')
  async getOne(@Param('id') id: number) {
    return await this.cuponService.getOne(id);
  }

  @Get('codigo/:codigo')
  async getOneCodigo(@Param('codigo') codigo: string) {
    return await this.cuponService.getByCodigo(codigo);
  }

  @Post()
  async createProducto(@Body() body: CreateCuponDescuento) {
    return await this.cuponService.create(body);
  }

  @Put(':id')
  async updateProducto(@Param('id') id: number, @Body() body: UpdateCuponDescuento) {
    return await this.cuponService.update(id, body);
  }

  @Delete(':id')
  async deleteProducto(@Param('id') id: number) {
    return await this.cuponService.delete(id);
  }

  //HU-F08
  @Post('aplicarcupon')
  async mostrardescuentoaplicado(@Body()body:{codigo:string;total:number}){
    const {codigo,total}=body;
    return await this.cuponService.mostrardescuentoaplicado(codigo,total);
  }
}
