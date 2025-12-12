import {
    IsString,
    IsNotEmpty,
  } from 'class-validator';
  
  export class CreateProveedor{
    @IsString()
    @IsNotEmpty()
    nombre: string;

    @IsString()
    @IsNotEmpty()
    telefono: string;

    @IsNotEmpty()
    @IsString()
    email: string;
    
    @IsNotEmpty()
    @IsString()
    direccion: string;
  }
  