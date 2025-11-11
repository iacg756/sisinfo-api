import { IsDateString,IsInt, IsNotEmpty,IsOptional,IsBoolean } from 'class-validator';

export class CreateLoteDto {
  @IsNotEmpty()
  producto_id: number; // id del producto asociado

  @IsDateString()
  fechaIngreso: Date;

  @IsNotEmpty()
  @IsDateString()
  fechaVencimiento: Date;


  @IsInt()
  @IsNotEmpty()
  cantidad: number;

}
