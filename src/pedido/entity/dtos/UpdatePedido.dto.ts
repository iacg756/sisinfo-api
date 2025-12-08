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
import { DetallePedidoDto } from 'src/detalle_pedido/entity/dtos/DetallePedido.dto';

export class UpdatePedido {

  @IsOptional()
  @IsEnum(['domicilio', 'retiro_tienda'])
  tipo_entrega?: string;

  @IsOptional()
  @IsEnum(['contra_entrega', 'pago_local'])
  metodo_pago?: string;

  @IsNumber()
  @IsOptional()
  zona_id?: number;

  @IsString()
  @IsOptional()
  direccion_envio?: string;

  @IsString()
  @IsOptional()
  notas?:string;

  @IsNumber()
  @IsOptional()
  latitud?:number;

  @IsNumber()
  @IsOptional()
  longitud?:number;

  @IsString()
  @IsOptional()
  codigo_cupon?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  fecha_entrega_programada?: Date;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DetallePedidoDto)
  cambios?: DetallePedidoDto[];

  @IsNumber()
  @IsOptional()
  repartidor_id?: number;

  @IsString()
  @IsOptional()
  @IsEnum(['pendiente', 'en_camino', 'entregado', 'cancelado'])
  estado?: string;
}