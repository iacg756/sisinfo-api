import { 
    IsNotEmpty, 
    IsEmail, 
    IsString 
} from "class-validator";

export class CreateUsuario{
    @IsString()
    @IsNotEmpty()
    ci: string;
   
    @IsEmail()
    @IsNotEmpty()
    email: string;
   
    @IsString()
    @IsNotEmpty()
    password: string;
   
    @IsString()
    @IsNotEmpty()
    nombre: string;
   
    @IsString()
    @IsNotEmpty()
    telefono: string;
   
    @IsString()
    @IsNotEmpty()
    direccion: string;
   
    @IsNotEmpty()
    rolId: number;
}