import {Controller, Post , Body, UseGuards, Req} from "@nestjs/common"
import { AuthService } from "./auth.service"
import { LoginDto } from "./dto/login.dto"
import { RegisterDto } from "./dto/register.dto"
import { JwtAuthGuard } from './jwt-auth.guard';
@Controller('auth')
export class AuthController{
    constructor(private readonly authService:AuthService){}

    @Post('register')
    async register(@Body() body:RegisterDto){
        return await this.authService.register(body);
    }

    @Post('login')
    async login(@Body() body:LoginDto){
        return await this.authService.login(body);
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    async logout(@Req() req) {
    return this.authService.logout(req.user.userId);
    }
}