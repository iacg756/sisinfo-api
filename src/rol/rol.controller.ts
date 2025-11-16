import { Controller, Get, Post, Body , Param, Delete} from "@nestjs/common";
import { RolService } from "./rol.service";
import { CreateRol } from "./entity/dtos/CreateRol.dto";
@Controller("rol")
export class RolController{
    constructor(private readonly rolService:RolService){}
    @Get()
    async getAll(){
        return await this.rolService.getAll();
    }
    @Get(':id')
    async getOne(@Param('id') id: number) {
        return await this.rolService.getOne(id);
    }

    @Post()
    async createRol(@Body() body: CreateRol){
        return await this.rolService.createRol(body);
    }
}