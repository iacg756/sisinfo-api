import { IsString, IsNotEmpty } from 'class-validator';

export class CreateProducto {
  @IsString()
  @IsNotEmpty()
  nombre: string;
  @IsNotEmpty()
  descripcion: string;
  @IsNotEmpty()
  precio: number;
  @IsNotEmpty()
  categoria: string;
  @IsNotEmpty()
  estado_disponibilidad: string;
}
