import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsPositive,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { DetalleVentaPosDto } from 'src/DetalleVentaPos/entity/dto/DetalleVentaPos.dto';

export class CreateVentaPosDto {
  @IsInt({ message: 'El vendedor_id debe ser un número entero' })
  @IsPositive({ message: 'El vendedor_id debe ser un número positivo' })
  @IsNotEmpty({ message: 'El vendedor_id no puede estar vacío' })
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