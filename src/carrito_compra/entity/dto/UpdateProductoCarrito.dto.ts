import { IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class UpdateProductoCarrito {
  @IsNumber()
  @IsPositive()
  cantidad: number;
}