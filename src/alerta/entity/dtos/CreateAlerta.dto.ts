import {IsString,IsNotEmpty,} from 'class-validator';
  
export class CreateAlerta{
  @IsString()
  @IsNotEmpty()
  titulo: string;
  
  @IsString()
  @IsNotEmpty()
  descripcion: string;
}