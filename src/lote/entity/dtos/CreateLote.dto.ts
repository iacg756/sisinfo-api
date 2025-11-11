import { IsNotEmpty, IsString, IsInt, IsPositive, Min } from 'class-validator';

export class CreateLote {
  @IsNotEmpty()
  @IsInt()
  productoId: number;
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
