import { IsInt, IsPositive } from 'class-validator';

export class CreateDetallePedidoDto {
  @IsInt()
  @IsPositive()
  producto_id: number;

  @IsInt()
  @IsPositive()
  cantidad: number;
}
