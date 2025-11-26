import { Controller, Post, Body, UseGuards, Req, Res, Get } from "@nestjs/common"
import type { Response } from 'express';
import { AuthService } from "./auth.service"
import { LoginDto } from "./dto/login.dto"
import { RegisterDto } from "./dto/register.dto"
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    async register(@Body() body: RegisterDto) {
        return await this.authService.register(body);
    }

    @Post('login')
    async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: Response) {
        const { refresh_token, ...result } = await this.authService.login(body);
        res.cookie('refresh_token', refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax', // or 'none' if cross-site
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        return result;
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    async logout(@Req() req, @Res({ passthrough: true }) res: Response) {
        res.clearCookie('refresh_token');
        return this.authService.logout(req.user.userId);
    }

    @Post('refresh')
    async refresh(@Req() req, @Res({ passthrough: true }) res: Response) {
        const refreshToken = req.cookies['refresh_token'];
        const { refresh_token: newRefreshToken, ...result } = await this.authService.refreshToken(refreshToken);

        res.cookie('refresh_token', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return result;
    }

    @Get('check-status')
    @UseGuards(JwtAuthGuard)
    async checkStatus(@Req() req) {
        return this.authService.checkStatus(req.user.id);
    }
}