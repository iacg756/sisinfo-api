import { Type } from 'class-transformer';
import {
    IsString,
    IsNotEmpty,
    IsInt,
    IsPositive,
    Min,
    IsNumber,
    IsDate,
  } from 'class-validator';

  export class UpdateLote{

    @IsPositive()
    @IsNotEmpty()
    @IsInt()
    producto_id: number
    @IsInt()
    @IsNumber()
    @IsPositive()
    @Min(0)
    cantidad: number;
    @IsString()
    @IsNotEmpty()
    codigoLote: string;
    @IsDate()
    @Type(() => Date)
    fechaVencimiento: Date;
  }