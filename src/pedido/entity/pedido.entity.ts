import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Usuario } from '../../usuario/entity/usuario.entity';
import { Zona_Geografica } from '../../zona_geografica/entity/zona_geografica.entity';
import { Cupon_Descuento } from '../../cupon_descuento/entity/cupon_descuento.entity';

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

  @ManyToOne(() => Zona_Geografica)
  @JoinColumn({ name: 'zona_id' })
  zona: Zona_Geografica;

  @ManyToOne(() => Cupon_Descuento, { nullable: true })
  @JoinColumn({ name: 'cupon_id' })
  cupon: Cupon_Descuento;

  @Column({ name: 'direccion_envio', length: 255 })
  direccionEnvio: string;

  @Column({
    name: 'costo_envio_calculado',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  costoEnvioCalculado: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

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
  tipoEntrega: string;

  @Column({
    name: 'metodo_pago',
    type: 'enum',
    enum: ['contra_entrega', 'pago_local'],
  })
  metodoPago: string;

  @Column({
    name: 'fecha_entrega_programada',
    type: 'timestamp',
    nullable: true,
  })
  fechaEntregaProgramada: Date;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn: Date;

  @Column({ name: 'descuento_aplicado', type: 'decimal', precision: 10, scale: 2, default: 0 })
  descuento_aplicado: number;

  @Column({ name: 'cupon_codigo', type: 'varchar', length: 50, nullable: true })
  cupon_codigo: string;
}
