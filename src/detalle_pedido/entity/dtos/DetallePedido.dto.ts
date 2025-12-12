import { 
  IsInt, 
  Min,
  IsPositive 
} from 'class-validator';

export class DetallePedidoDto {
  @IsInt()
  @IsPositive()
  producto_id: number;

  @IsInt()
  @Min(0)
  cantidad: number;
}
