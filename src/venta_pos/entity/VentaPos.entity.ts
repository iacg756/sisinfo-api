import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Usuario } from '../../usuario/entity/usuario.entity';
import { Detalle_Venta_POS } from 'src/detalle_venta_pos/entity/detalle_venta_pos.entity';

@Entity()
export class Venta_POS {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'vendedor_id' })
  vendedor: Usuario;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn: Date;

  @OneToMany(() => Detalle_Venta_POS, (detalle) => detalle.ventaPos)
  detalles: Detalle_Venta_POS[];
}