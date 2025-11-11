import { IsString, IsNotEmpty,IsInt,IsPositive, Min } from 'class-validator';

export class CreateProducto {
  @IsString()
  @IsNotEmpty()
  nombre: string;
  @IsString()
  @IsNotEmpty()
  codigoDeBarras: string;
  @IsNotEmpty()
  @IsString()
  descripcion: string;
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @IsPositive()
  precio: number;
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  categoria: number;
  @IsNotEmpty()
  estado_disponibilidad: string;
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @IsPositive()
  stockActual: number;
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @IsPositive()
  umbralMinimo: number;
}
