import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Lote } from "./entity/lote.entity";
import { LoteController } from "./lote.controller";
import { LoteService } from "./lote.service";
import { ProductoModule } from "src/producto/producto.module";

@Module({
  imports: [
    ProductoModule,
    TypeOrmModule.forFeature([Lote]),
  ],
  controllers: [LoteController],
  providers: [LoteService],
  exports: [TypeOrmModule]
})

export class LoteModule{}
