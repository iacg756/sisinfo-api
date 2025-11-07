import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Pedido } from '../../pedido/entity/pedido.entity';
import { Venta_POS } from '../../venta_pos/entity/venta_pos.entity';

@Entity()
export class Devolucion {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Pedido, { nullable: true })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

  @ManyToOne(() => Venta_POS, { nullable: true })
  @JoinColumn({ name: 'venta_pos_id' })
  ventaPos: Venta_POS;

  @Column({ type: 'text', nullable: true })
  motivo: string;

  @Column({
    name: 'estado_stock_devuelto',
    type: 'enum',
    enum: ['buen_estado', 'roto', 'vencido'],
  })
  estadoStockDevuelto: string;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: ['pendiente', 'aprobado', 'rechazado'],
    default: 'pendiente',
  })
  estado: string;

  @CreateDateColumn({ type: 'timestamp' })
  fecha: Date;
}
