import {IsString,IsDate,IsBoolean, IsNumber, IsOptional, Min,} from 'class-validator';
import { Type } from 'class-transformer';
export class UpdateCuponDescuento{
    @IsOptional()
    @IsString()
    codigo?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    valor?: number;

    @IsOptional()
    @IsBoolean()
    es_porcentaje?: boolean;

    @IsOptional()
    @Type(() => Date)
    @IsDate()
    fecha_vencimiento?: Date; 

    @IsNumber()
    @IsOptional()
    usos_disponibles?: number;
}