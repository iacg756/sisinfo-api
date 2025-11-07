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

    @Post()
    async crearProducto(@Body() body:CreateProducto){
        return await this.productoService.create(body)
    }

    @Delete(':id')
    async eliminarProducto(@Param('id') id:number){
        return await this.productoService.delete(id)
    }
}