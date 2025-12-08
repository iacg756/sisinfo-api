import { Type } from 'class-transformer';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsDate
} from 'class-validator';

export class CreatePedido {

  @IsEnum(['domicilio', 'retiro_tienda']) 
  tipo_entrega: string;
  
  @IsEnum(['contra_entrega', 'pago_local']) 
  metodo_pago: string;

  @IsNumber()
  @IsOptional()
  zona_id?:number;

  @IsString()
  @IsOptional()
  direccion_envio?:string;

  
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
  codigo_cupon?:string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  fecha_entrega_programada?: Date;
}
