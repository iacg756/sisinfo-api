import {
    IsNotEmpty,
    IsInt,
    IsPositive,
    } from 'class-validator';

  export class ReduceStock {
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    producto_Id: number;
  
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    cantidad: number;
  }