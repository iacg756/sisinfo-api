import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || process.env.JWT_SECRET || 'secretKey',
        });
    }

    async validate(payload: any) {
          return {
    id: payload.id,
    nombre: payload.nombre,
    rol_id: payload.rol_id,
    rol: payload.rol,
    email: payload.email,
  };
    }
}
