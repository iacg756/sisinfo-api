import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsNumber,
  IsPositive,
  IsOptional,
} from 'class-validator';

export class UpdateProducto {
  @IsOptional()
  @IsString()
  nombre?: string;

  @IsOptional()
  @IsString()
  codigo?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  precio?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  categoriaId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  proveedorId?: number;

  @IsOptional()
  @IsString()
  estado_disponibilidad?: string;

  @IsOptional()
  @IsInt()
  stock?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  umbral_minimo?: number;

  @IsOptional()
  @IsString()
  foto_url?: string;
}
