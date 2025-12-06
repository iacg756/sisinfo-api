
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Proveedor } from '../../proveedor/entity/proveedor.entity';
import { Detalle_Orden_Compra } from 'src/detalle_orden_compra/entity/detalle_orden_compra.entity';

@Entity()
export class Orden_Compra {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Proveedor, { eager: true })
  @JoinColumn({ name: 'proveedor_id' })
  proveedor: Proveedor;

  @OneToMany(() => Detalle_Orden_Compra, detalle => detalle.ordenCompra)
  detalles: Detalle_Orden_Compra[];

  @Column({ 
    name: 'fecha_creacion', 
    type: 'datetime', 
    default: () => 'CURRENT_TIMESTAMP' 
  })
  fechaCreacion: Date;

  @Column({
    type: 'enum',
    enum: ['pendiente', 'recibido'],
    default: 'pendiente'
  })
  estado: string;

  // @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  // montoTotal: number;
  @OneToMany(()=> Detalle_Orden_Compra, detalle => detalle.ordenCompra,  {cascade:['insert','update']})
  detalle:Detalle_Orden_Compra[];
}