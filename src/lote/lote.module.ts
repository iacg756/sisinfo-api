import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Lote } from "./entity/lote.entity";
import { LoteController } from "./lote.controller";
import { LoteService } from "./lote.service";
import { ProductoModule } from "src/producto/producto.module";

import { Usuario } from "src/usuario/entity/usuario.entity";
import { Alerta } from "src/alerta/entity/alerta.entity";

@Module({
  imports: [
    ProductoModule,
    TypeOrmModule.forFeature([Lote, Usuario, Alerta])
  ],
  controllers: [LoteController],
  providers: [LoteService],
  exports: [TypeOrmModule]
})

export class LoteModule{}
