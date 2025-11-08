import { Controller, Get, Post, Body , Param, Delete} from "@nestjs/common";
import { CreateCategoria } from './entity/dtos/CreateCategoria.dto';
import { CategoriaService } from './categoria.service';
@Controller('categoria')
export class CategoriaController{
    constructor(private readonly categoriaService:CategoriaService){}
    
    @Get()
    async getAll(){
        return await this.categoriaService.getAll()
    }

    @Get(':id')
    async getOne(@Param('id') id: number) {
        return await this.categoriaService.getOne(id);
    }

    @Post()
    async createCategoria(@Body() body:CreateCategoria){
        return await this.categoriaService.create(body)
    }

    @Delete(':id')
    async eliminarProducto(@Param('id') id:number){
        return await this.categoriaService.delete(id)
    }
    
}