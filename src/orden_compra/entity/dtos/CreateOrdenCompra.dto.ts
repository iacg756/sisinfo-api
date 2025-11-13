import {
    IsNotEmpty,
    IsInt,
    IsPositive,
    IsArray,
    ValidateNested,
    } from 'class-validator';
  import { Type } from 'class-transformer';
  import { CreateDetalleOrdenCompra } from 'src/detalle_orden_compra/entity/dtos/CreateDetalleOrdenCompra.dto';

  export class CreateOrdenCompra {
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    proveedor_id: number;
  
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleOrdenCompra)
    detalles: CreateDetalleOrdenCompra[];
  }
  