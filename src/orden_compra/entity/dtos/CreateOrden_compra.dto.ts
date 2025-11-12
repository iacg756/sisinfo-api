import {
    IsNotEmpty,
    IsInt,
    IsPositive,
  } from 'class-validator';
  
  export class CreateOrden_compra {
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    almacen_id: number;
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    proveedor_id: number;
  }
  