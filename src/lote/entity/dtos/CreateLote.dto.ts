import { IsNotEmpty,IsString } from "class-validator";
export class CreateLote{
    @IsNotEmpty()
    productoId:number;
    @IsNotEmpty()
    fechaVencimiento:Date;
    @IsNotEmpty()
    cantidad:number;
    @IsNotEmpty()
    @IsString()
    codigoLote:string
}