import { 
  IsEnum, 
  IsOptional, 
  IsString 
} from 'class-validator';

export class UpdateDevolucion {
  @IsOptional()
  @IsString()
  motivo?: string;

  @IsOptional()
  @IsEnum(['pendiente', 'aprobado', 'rechazado'])
  estado?: string;

  @IsOptional()
  @IsEnum(['buen_estado', 'roto', 'vencido'])
  estadoStockDevuelto?: string;
}