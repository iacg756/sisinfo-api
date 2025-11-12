import { Controller, Get, Post, Body , Param, Delete,Put} from "@nestjs/common";
import { CreateProveedor } from './entity/dtos/CreateProveedor.dto';
import { ProveedorService } from './proveedor.service';
import { UpdateProveedor } from "./entity/dtos/UpdateProveedor.dto";
@Controller('proveedor')
export class ProveedorController{
    constructor(private readonly proveedorService:ProveedorService){}
    
    @Get()
    async getAll(){
        return await this.proveedorService.getAll();
    }
    @Post()
    async createProveedor(@Body() body:CreateProveedor){
        return await this.proveedorService.create(body)
    }

    @Get(':id')
    async getOne(@Param('id') id: number) {
        return await this.proveedorService.getOne(id);
    }

    @Delete(':id')
    async deleteProveedor(@Param('id') id:number){
        return await this.proveedorService.delete(id)
    }

    @Put(':id')
    async updateProveedor(@Param('id') id: number, @Body() body:UpdateProveedor) {
        return this.proveedorService.update(id, body);
    }
}