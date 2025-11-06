import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Venta_POS } from '../../venta_pos/entity/venta_pos.entity';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class Detalle_Venta_POS {
  @PrimaryColumn({ name: 'venta_pos_id' })
  ventaPosId: number;

  @PrimaryColumn({ name: 'producto_id' })
  productoId: number;

  @ManyToOne(() => Venta_POS)
  @JoinColumn({ name: 'venta_pos_id' })
  ventaPos: Venta_POS;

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
