import {IsString,IsNotEmpty,IsDateString,IsBoolean, IsNumber, IsOptional,} from 'class-validator';
export class CreateCuponDescuento{
    @IsNotEmpty()
    @IsString()
    codigo: string;

    @IsNotEmpty()
    @IsString()
    valor: number;

    @IsNotEmpty()
    @IsBoolean()
    es_porcentaje: boolean;

    @IsNotEmpty()
    @IsDateString()
    fecha_vencimiento: Date; 

    @IsNumber()
    @IsOptional()
    usos_disponibles?: number;
}