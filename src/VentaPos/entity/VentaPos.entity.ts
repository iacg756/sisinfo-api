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
import { DetalleVentaPos } from 'src/DetalleVentaPos/entity/DetalleVentaPos.entity';

@Entity()
export class VentaPos {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'vendedor_id' })
  vendedor: Usuario;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2 
  })
  total: number;

  @Column({
    type: 'enum',
    enum: ['completada', 'cancelado'],
    default: 'completada',
  })
  estado: string;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn: Date;

  @OneToMany(() => DetalleVentaPos, (detalle) => detalle.ventaPos)
  detalles: DetalleVentaPos[];
}