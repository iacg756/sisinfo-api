import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lote } from './entity/lote.entity';
import { LoteService } from './lote.service';
import { LoteController } from './lote.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lote])
  ],
  controllers: [LoteController],
  providers: [LoteService],
  exports: [TypeOrmModule]
})
export class LoteModule {}

