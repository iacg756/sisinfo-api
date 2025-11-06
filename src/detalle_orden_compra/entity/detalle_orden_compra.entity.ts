import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Orden_Compra } from '../../orden_compra/entity/orden_compra.entity';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class Detalle_Orden_Compra {
  @PrimaryColumn({ name: 'orden_compra_id' })
  ordenCompraId: number;

  @PrimaryColumn({ name: 'producto_id' })
  productoId: number;

  @ManyToOne(() => Orden_Compra)
  @JoinColumn({ name: 'orden_compra_id' })
  ordenCompra: Orden_Compra;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ name: 'cantidad_solicitada', type: 'int' })
  cantidadSolicitada: number;

  @Column({ name: 'precio_unitario_acordado', type: 'decimal', precision: 10, scale: 2, nullable: true })
  precioUnitarioAcordado: number;
}
