import { Controller, Get } from '@nestjs/common';
import { ZonaGeograficaService } from './zona_geografica.service';

@Controller('zona-geografica')
export class ZonaGeograficaController {
    constructor(private readonly zonaService: ZonaGeograficaService) { }

    @Get()
    async findAll() {
        return await this.zonaService.findAll();
    }
}
