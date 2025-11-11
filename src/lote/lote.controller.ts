import { Controller, Get, Post, Body , Param, Delete,Query,Put} from "@nestjs/common";
import { LoteService } from "./lote.service";
import { CreateLote } from "./entity/dtos/CreateLote.dto";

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
}
