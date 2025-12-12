import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsPositive,
  IsOptional,
  IsEnum,
} from 'class-validator';

export class CreateAlerta {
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

  @IsOptional()
  @IsEnum(['info', 'advertencia', 'critico', 'exito'])
  tipo?: string;
}