import { IsDateString,IsInt, IsNotEmpty,IsOptional,IsBoolean } from 'class-validator';

export class CreateProducto {
  @IsNotEmpty()
  productoId: number; // id del producto asociado

  @IsDateString()
  fechaIngreso: string;

  @IsDateString()
  fechaVencimiento: string;

  @IsInt()
  @IsNotEmpty()
  cantidad: number;

  @IsOptional()
  @IsBoolean()
  estaVencido?: boolean;

  @IsOptional()
  @IsInt()
  cantidadVencida?: number;
}
