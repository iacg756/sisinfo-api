import {
    IsString,
    IsNotEmpty,
    IsInt,
    IsPositive,
  } from 'class-validator';
  
  export class CreateAlerta{
    @IsString()
    @IsNotEmpty()
    titulo: string;
    @IsString()
    @IsNotEmpty()
    descripcion: string;
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    usuario_Id: number;
  }