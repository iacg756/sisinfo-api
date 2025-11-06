import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn } from 'typeorm';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class Inventario {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Producto)
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ name: 'stock_actual', type: 'int', default: 0 })
  stockActual: number;

  @Column({ name: 'umbral_minimo', type: 'int', default: 10 })
  umbralMinimo: number;
}
