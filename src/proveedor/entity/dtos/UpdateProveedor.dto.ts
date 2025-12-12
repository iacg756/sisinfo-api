import {
    IsString,
    IsNotEmpty,
    IsOptional,
  } from 'class-validator';
  
  export class UpdateProveedor{
    @IsOptional()
    @IsString()
    nombre?: string;

    @IsOptional()
    @IsString()
    telefono?: string;

    @IsOptional()
    @IsString()
    email?: string;

    @IsOptional()
    @IsString()
    direccion?: string;
  }
  