import { Controller, Get, Post, Body , Param, Delete} from "@nestjs/common";
import { CreateProducto } from "./entity/dtos/CreateProducto.dto";
import {ProductoService} from "./producto.service"

@Controller('producto')
export class ProductoController{
    
    constructor(private readonly productoService:ProductoService){}

    @Get()
    async getAll(){
        return await this.productoService.getAll()
    }

    @Get("like/:search")
    async getAllSearch(@Param('search') search: string) {
      if (search) return this.productoService.searchByName(search);
       return this.productoService.getAll();
    }

    @Post()
    async createProducto(@Body() body:CreateProducto){
        return await this.productoService.create(body)
    }

    @Delete(':id')
    async deleteProducto(@Param('id') id:number){
        return await this.productoService.delete(id)
    }

    @Get(':id')
    async getOne(@Param('id') id: number) {
        return await this.productoService.getOne(id);
    }
}