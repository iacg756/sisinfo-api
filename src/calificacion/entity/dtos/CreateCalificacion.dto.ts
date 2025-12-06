import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  IsPositive,
} from 'class-validator';

export class CreateCalificacion {
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  pedido_id: number;

  @IsNotEmpty()
  @IsInt()
  @Min(1, { message: 'El puntaje mínimo es 1' })
  @Max(5, { message: 'El puntaje máximo es 5' })
  puntaje: number;

  @IsOptional()
  @IsString()
  comentario?: string;
}