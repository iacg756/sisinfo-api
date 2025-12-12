import { 
  Entity, 
  Column, 
  PrimaryColumn, 
  ManyToOne, 
  JoinColumn 
} from 'typeorm';
import { Pedido } from '../../pedido/entity/pedido.entity';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class Detalle_Pedido {
  @PrimaryColumn({ name: 'pedido_id' })
  pedidoId: number;

  @PrimaryColumn({ name: 'producto_id' })
  productoId: number;

  @ManyToOne(() => Pedido)
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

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
