import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Param,
    ParseIntPipe, 
} from "@nestjs/common";
import { RolService } from "./rol.service";
import { CreateRol } from "./entity/dtos/CreateRol.dto";
import { JwtAuthGuard } from '../authentication/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from '../authentication/roles.guard';
import { Roles } from '../authentication/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller("rol")
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolController {
    constructor(private readonly rolService: RolService) { }

    @Roles(Role.ADMIN)
    @Get()
    async getAll() {
        return await this.rolService.getAll();
    }

    @Roles(Role.ADMIN)
    @Get(':id')
    async getOneRol(@Param('id',ParseIntPipe) id: number) {
        return await this.rolService.getOne(id);
    }

    @Roles(Role.ADMIN)
    @Post()
    async createRol(@Body() body: CreateRol) {
        return await this.rolService.create(body);
    }
}