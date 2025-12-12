import { 
    IsEmail, 
    IsOptional, 
    IsString, 
    MinLength 
} from 'class-validator';

export class UpdateProfileDto {
    @IsOptional()
    @IsString()
    ci: string;

    @IsOptional()
    @IsString()
    nombre?: string;

    @IsOptional()
    @IsEmail()
    email?: string;
    
    @IsOptional()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    password?: string;
    
    @IsOptional()
    telefono?: string;
    
    @IsOptional()
    direccion?: string;
    
    @IsOptional()
    foto_url?: string;
}
