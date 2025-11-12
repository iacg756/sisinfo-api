import { Controller, Get, Post, Body , Param, Delete,Query,Put} from "@nestjs/common";
import { LoteService } from "./lote.service";
import { CreateLote } from "./entity/dtos/CreateLote.dto";
import { UpdateLote } from "./entity/dtos/UpdateLote.dto";
import { transformFromAstAsync } from "@babel/core";

@Controller('lote')
export class LoteController{
    constructor(private readonly loteService:LoteService){}

    @Get()
    async getLotes(){
        return await this.loteService.getAll();
    }

    @Post()
    async createLote(@Body() body:CreateLote){
        return await this.loteService.createLote(body);
    }

    @Delete(':id')
    async deleteLote(@Param('id') id : number){
        return await this.loteService.deleteLote(id);
    }

    @Put(':id')
    async updateLote(@Param('id') id:number, @Body() body: UpdateLote){
        return await this.loteService.updateLote(id,body);
    }
}
