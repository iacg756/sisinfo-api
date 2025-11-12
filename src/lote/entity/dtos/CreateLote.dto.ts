import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsInt,
  IsPositive,
  Min,
  IsDate,
} from 'class-validator';

export class CreateLote {
  @IsNotEmpty()
  @IsInt()
  producto_id: number;
  @Type(() => Date)
  @IsDate()
  fechaVencimiento: Date;
  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Min(1)
  cantidad: number;
  @IsNotEmpty()
  @IsString()
  codigoLote: string;
}
