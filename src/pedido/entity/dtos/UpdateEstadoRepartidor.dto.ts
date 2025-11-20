import { IsString, IsIn } from 'class-validator';

export class UpdateEstadoRepartidor {
  
  @IsString()
  @IsIn(['en_camino', 'entregado','cancelado'], {
    message: 'El estado debe ser: en_camino, entregado,cancelado',
  })
  estado: string;
}
