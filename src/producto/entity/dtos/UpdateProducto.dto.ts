import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsNumber,
  IsPositive,
} from 'class-validator';

export class UpdateProducto {
  @IsString()
  @IsNotEmpty()
  nombre?: string;

  @IsString()
  @IsNotEmpty()
  codigo?: string;

  @IsNotEmpty()
  @IsString()
  descripcion?: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  precio?: number;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  categoriaId?: number;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  proveedorId?: number;

  @IsNotEmpty()
  estado_disponibilidad?: string;

  @IsNotEmpty()
  @IsInt()
  stock?: number;

  @IsNotEmpty()
  @IsInt()
  @Min(0)
  umbral_minimo?: number;

  @IsString()
  foto_url?: string;
}
