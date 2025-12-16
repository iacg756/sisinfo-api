import { 
  IsInt, 
  Min,
  IsPositive 
} from 'class-validator';

export class DetallePedidoDto {
  @IsInt()
  @IsPositive()
  productoId: number;

  @IsInt()
  @Min(0)
  cantidad: number;
}
