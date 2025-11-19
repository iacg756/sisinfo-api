import {
  IsNotEmpty,
  IsString,
  IsInt,
  IsPositive,
  IsOptional,
  IsEnum,
} from 'class-validator';

export class CreateDevolucion {
  @IsOptional()
  @IsInt()
  @IsPositive()
  pedido_id?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  venta_pos_id?: number;

  @IsString()
  @IsNotEmpty()
  motivo: string;

  @IsNotEmpty()
  @IsEnum(['buen_estado', 'roto', 'vencido'])
  estadoStockDevuelto: string;
}