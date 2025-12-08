import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Rol } from 'src/rol/entity/rol.entity';
import {Pedido} from 'src/pedido/entity/pedido.entity';

@Entity()
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  ci: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', length: 255, select: false })
  passwordHash: string;

  @Column({ length: 255 })
  nombre: string;

  @Column({ length: 255, nullable: true })
  telefono: string;

  @Column({ length: 255, nullable: true })
  direccion: string;

  @Column({ length: 255, nullable: true })
  foto_url: string;

  @ManyToOne(() => Rol, { eager: true })
  @JoinColumn({ name: 'rol_id' })
  rol: Rol;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'creador_id' })
  creador: Usuario;

  // Agrega esto en Usuario:
  @OneToMany(() => Pedido, (pedido) => pedido.cliente)
  pedidos: Pedido[];

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn: Date;

  @Column({ nullable: true })
  refresh_token: string;

  @OneToMany(()=> Usuario, (usuario)=>usuario.creador)
  subordinados:Usuario[];


}
