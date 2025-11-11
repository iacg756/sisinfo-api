import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class Lote {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ name: 'fecha_ingreso', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  fechaIngreso: Date;

  @Column({ name: 'fecha_vencimiento', type: 'datetime', nullable: true })
  fechaVencimiento: Date;

  @Column({ type: 'int' })
  cantidad: number;

  // Estado del lote (puede ser OK o VENCIDO)
  @Column({ default: 'OK' })
  estado: string;
}
