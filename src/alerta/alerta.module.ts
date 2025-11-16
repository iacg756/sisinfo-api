import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertaController } from './alerta.controller';
import { AlertaService } from './alerta.service';
import { Alerta } from './entity/alerta.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([Alerta]),
  ],
  controllers: [AlertaController],
  providers: [AlertaService],
  exports: [TypeOrmModule, AlertaService]

})export class AlertaModule {}