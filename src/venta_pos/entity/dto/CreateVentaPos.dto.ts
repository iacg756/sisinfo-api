import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsPositive,
  ValidateNested,
  ArrayMinSize,
  Min,
} from 'class-validator';

class DetalleVentaPosDto {
  @IsInt({ message: 'El productoId debe ser un número entero' })
  @IsPositive({ message: 'El productoId debe ser un número positivo' })
  @IsNotEmpty({ message: 'El productoId no puede estar vacío' })
  producto_id: number;

  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  @IsPositive({ message: 'La cantidad debe ser un número positivo' })
  @IsNotEmpty({ message: 'La cantidad no puede estar vacía' })
  cantidad: number;
}

export class CreateVentaPosDto {
  @IsInt({ message: 'El vendedorId debe ser un número entero' })
  @IsPositive({ message: 'El vendedorId debe ser un número positivo' })
  @IsNotEmpty({ message: 'El vendedorId no puede estar vacío' })
  vendedor_id: number;

  @IsArray({ message: 'Los detalles deben ser un arreglo' })
  @ValidateNested({
    each: true,
    message: 'Cada detalle debe ser un objeto válido',
  })
  @ArrayMinSize(1, { message: 'La venta debe tener al menos un producto' })
  @Type(() => DetalleVentaPosDto)
  @IsNotEmpty({ message: 'Los detalles no pueden estar vacíos' })
  detalles: DetalleVentaPosDto[];
}
