import {
    IsString,
    IsNotEmpty,
    IsInt,
    IsPositive,
    Min,
    IsNumber,
  } from 'class-validator';
  
  export class CreateProducto {
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    orden_compra_id: number;
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    producto_id: number;




    @IsString()
    @IsNotEmpty()
    nombre: string;
    @IsString()
    @IsNotEmpty()
    codigo: string;
    @IsNotEmpty()
    @IsString()
    descripcion: string;
    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    @IsPositive()
    precio: number;
    
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    proveedorId: number;
    @IsNotEmpty()
    estado_disponibilidad: string;
    @IsNotEmpty()
    @IsInt()
    @Min(0)
    @IsPositive()
    stock: number;
    @IsNotEmpty()
    @IsInt()
    @Min(0)
    @IsPositive()
    umbral_minimo: number;
  }