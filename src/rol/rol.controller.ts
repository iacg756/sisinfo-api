import { Controller, Get, Post, Body , Param, Delete} from "@nestjs/common";
import { RolService } from "./rol.service";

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
}