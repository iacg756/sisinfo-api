import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Carrito_Compra } from '../../carrito_compra/entity/carrito_compra.entity';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class Detalle_Carrito {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Carrito_Compra, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'carrito_id' })
  carrito: Carrito_Compra;

  @ManyToOne(() => Producto, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ type: 'int', default: 1 })
  cantidad: number;
}
