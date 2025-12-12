import { 
  IsInt, 
  IsNotEmpty, 
  IsPositive, 
  Min 
} from 'class-validator';

export class DetalleVentaPosDto {
  @IsInt({ message: 'El producto_id debe ser un número entero' })
  @IsPositive({ message: 'El producto_id debe ser un número positivo' })
  @IsNotEmpty({ message: 'El producto_id no puede estar vacío' })
  producto_id: number;

  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  @IsPositive({ message: 'La cantidad debe ser un número positivo' })
  @IsNotEmpty({ message: 'La cantidad no puede estar vacía' })
  cantidad: number;
}