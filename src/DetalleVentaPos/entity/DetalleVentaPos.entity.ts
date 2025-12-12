import { 
  Entity, 
  Column, 
  PrimaryColumn, 
  ManyToOne, 
  JoinColumn 
} from 'typeorm';
import { VentaPos } from '../../VentaPos/entity/VentaPos.entity';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class DetalleVentaPos {
  @PrimaryColumn({ name: 'venta_pos_id' })
  ventaPosId: number;

  @PrimaryColumn({ name: 'producto_id' })
  productoId: number;

  @ManyToOne(() => VentaPos, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'venta_pos_id' })
  ventaPos: VentaPos;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({
    name: 'precio_unitario_congelado',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  precioUnitarioCongelado: number;
}
