import { Type } from 'class-transformer';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsDate,
  IsArray,
  ValidateNested
} from 'class-validator';
import { DetalleVentaPosDto } from 'src/DetalleVentaPos/entity/dto/DetalleVentaPos.dto';

export class UpdatePedido {

  @IsOptional()
  @IsEnum(['domicilio', 'retiro_tienda']) 
  tipo_entrega?: string;
  
  @IsOptional()
  @IsEnum(['contra_entrega', 'pago_local']) 
  metodo_pago?: string;

  @IsNumber()
  @IsOptional()
  zonaId?:number;

  @IsString()
  @IsOptional()
  direccion_envio?:string;

  @IsString()
  @IsOptional()
  codigo_cupon?:string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  fecha_entrega_programada?: Date;

  // CAMBIOS EN LOS PRODUCTOS DEL PEDIDO
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DetalleVentaPosDto)
  cambios?: DetalleVentaPosDto[];
}