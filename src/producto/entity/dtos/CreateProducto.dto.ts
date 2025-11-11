import { IsString, IsNotEmpty } from 'class-validator';

export class CreateProducto {
  @IsString()
  @IsNotEmpty()
  nombre: string;
  @IsString()
  @IsNotEmpty()
  codigoDeBarras: string;
  @IsNotEmpty()
  @IsString()
  descripcion: string;
  @IsNotEmpty()
  precio: number;
  @IsNotEmpty()
  @IsString()
  categoria: number;
  @IsNotEmpty()
  estado_disponibilidad: string;
  @IsNotEmpty()
  stockActual: number;
   @IsNotEmpty()
  umbralMinimo: number;
}
