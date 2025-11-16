import { PartialType } from '@nestjs/mapped-types';
import { CreateVentaPosDto } from './CreateVentaPos.dto';

export class UpdateVentaPosDto extends PartialType(CreateVentaPosDto) {


}
