import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateMensajeDto {
    @IsInt()
    @IsNotEmpty()
    sala_id: number;

    @IsString()
    @IsNotEmpty()
    contenido: string;
}