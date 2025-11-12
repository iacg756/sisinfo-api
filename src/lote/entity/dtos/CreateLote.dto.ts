import { IsNotEmpty, IsString, IsInt, IsPositive, Min, IsDateString } from 'class-validator';

export class CreateLote {
  @IsNotEmpty()
  @IsInt()
  producto_id: number;
  @IsDateString()
  fechaVencimiento: Date;
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Min(1)
  cantidad: number;
  @IsNotEmpty()
  @IsString()
  codigoLote: string;
}
