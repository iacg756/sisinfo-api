import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Usuario } from '../../usuario/entity/usuario.entity';
import { Cupon_Descuento } from '../../cupon_descuento/entity/cupon_descuento.entity';
import { Detalle_Pedido } from '../../detalle_pedido/entity/detalle_pedido.entity';

@Entity()
export class Pedido {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'cliente_id' })
  cliente: Usuario;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'repartidor_id' })
  repartidor: Usuario;

  @ManyToOne(() => Cupon_Descuento, { nullable: true })
  @JoinColumn({ name: 'cupon_id' })
  cupon: Cupon_Descuento | null;

  @Column({ name: 'direccion_envio', length: 255 })
  direccion_envio: string;

  @Column({ 
    name: 'notas', 
    length: 255,
    nullable: true 
  })
  notas: string;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2, 
    nullable: true 
  })
  latitud: number;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2, 
    nullable: true 
  })
  longitud: number;

  @Column({
    name: 'costo_envio_calculado',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  costo_envio_calculado: number;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2 
  })
  total_original: number;
  
  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2 
  })
  total_con_descuento: number;
  
  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2 
  })
  total_final: number;

  @Column({
    type: 'enum',
    enum: ['pendiente', 'en_camino', 'entregado', 'cancelado'],
    default: 'pendiente',
  })
  estado: string;

  @Column({
    name: 'tipo_entrega',
    type: 'enum',
    enum: ['domicilio', 'retiro_tienda'],
  })
  tipo_entrega: string;

  @Column({
    name: 'metodo_pago',
    type: 'enum',
    enum: ['contra_entrega', 'pago_local'],
  })
  metodo_pago: string;

  @Column({
    name: 'fecha_entrega_programada',
    type: 'timestamp',
    nullable: true,
  })
  fecha_entrega_programada: Date;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creado_en: Date;

  @OneToMany(() => Detalle_Pedido, detalle => detalle.pedido, {
    eager: true, 
    cascade: true, 
    onDelete: 'CASCADE' 
  })
  detalles: Detalle_Pedido[];

}
