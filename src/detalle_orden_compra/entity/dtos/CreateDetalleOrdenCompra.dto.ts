import {
    IsNotEmpty,
    IsInt,
    IsPositive
  } from 'class-validator';
  
  export class CreateDetalleOrdenCompra {
    
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    productoId: number;
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    cantidad: number;

  }
  