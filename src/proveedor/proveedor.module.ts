import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorController } from './proveedor.controller';
import { Proveedor } from './entity/proveedor.entity'
import { ProveedorService } from './proveedor.service';
import { Producto } from 'src/producto/entity/producto.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([Proveedor, Producto]),
  ],
  controllers: [ProveedorController],
  providers: [ProveedorService],
  exports: [TypeOrmModule]
})
export class ProveedorModule {}
