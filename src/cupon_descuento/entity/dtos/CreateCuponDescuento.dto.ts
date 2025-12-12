import {IsString,IsNotEmpty,IsDate,IsBoolean, IsNumber, IsOptional, Min,} from 'class-validator';
import { Type } from 'class-transformer';
export class CreateCuponDescuento{
    @IsNotEmpty()
    @IsString()
    codigo: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    valor: number;

    @IsNotEmpty()
    @IsBoolean()
    es_porcentaje: boolean;

    @IsDate()
    @Type(() => Date)
    fecha_vencimiento: Date; 

    @IsNumber()
    @IsOptional()
    usos_disponibles?: number;
}