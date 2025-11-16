import {
    IsString,
    IsNotEmpty,
  } from 'class-validator';
  
  export class CreateRol {
    @IsString()
    @IsNotEmpty()
    nombre: string;
    @IsNotEmpty()
    @IsString()
    descripcion: string;
  }
  