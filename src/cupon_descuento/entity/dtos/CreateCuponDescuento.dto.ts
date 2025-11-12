import {IsString,IsNotEmpty,IsDateString,IsBoolean, IsNumber, IsOptional, Min,} from 'class-validator';
export class CreateCuponDescuento{
    @IsNotEmpty()
    @IsString()
    codigo: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    valor: number;

    @IsBoolean()
    es_porcentaje: boolean;

    @IsDateString()
    fecha_vencimiento: Date; 

    @IsNumber()
    @IsOptional()
    usos_disponibles?: number;
}