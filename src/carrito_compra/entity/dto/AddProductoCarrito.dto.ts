import { 
  IsNotEmpty, 
  IsNumber, 
  IsPositive 
} from 'class-validator';

export class AddProductoCarrito {
  @IsNumber()
  @IsNotEmpty()
  productoId: number;

  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  cantidad: number;
}