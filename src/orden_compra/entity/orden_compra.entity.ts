import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Usuario } from '../../usuario/entity/usuario.entity';
import { Proveedor } from '../../proveedor/entity/proveedor.entity';

@Entity()
export class Orden_Compra {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'almacen_id' })
  almacen: Usuario;

  @ManyToOne(() => Proveedor)
  @JoinColumn({ name: 'proveedor_id' })
  proveedor: Proveedor;

  @CreateDateColumn({ name: 'fecha_creacion', type: 'timestamp' })
  fechaCreacion: Date;

  @Column({ type: 'enum', enum: ['pendiente', 'recibido', 'cancelado'], default: 'pendiente' })
  estado: string;
}
