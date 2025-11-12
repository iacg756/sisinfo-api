import {IsString,IsDate,IsBoolean, IsNumber, IsOptional, Min,} from 'class-validator';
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
    @IsDate()
    fecha_vencimiento?: Date; 

    @IsNumber()
    @IsOptional()
    usos_disponibles?: number;
}