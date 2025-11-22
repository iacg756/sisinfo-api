import { Controller, Get, Post, Body , Param, Delete} from "@nestjs/common";
import { RolService } from "./rol.service";
import { CreateRol } from "./entity/dtos/CreateRol.dto";
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';

@Controller("rol")
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolController{
    constructor(private readonly rolService:RolService){}

    @Roles('admin')
    @Get()
    async getAll(){
        return await this.rolService.getAll();
    }

    @Roles('admin')
    @Get(':id')
    async getOneRol(@Param('id') id: number) {
        return await this.rolService.getOne(id);
    }

    @Roles('admin')
    @Post()
    async createRol(@Body() body: CreateRol){
        return await this.rolService.create(body);
    }
}