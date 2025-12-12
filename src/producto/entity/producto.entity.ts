import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Categoria } from '../../categoria/entity/categoria.entity';
import { Proveedor } from 'src/proveedor/entity/proveedor.entity';

@Entity()
export class Producto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, unique: true })
  codigo: string;

  @Column({ length: 255 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 2 
  })
  precio: number;

  @Column({ length: 2048, nullable: true })
  foto_url: string;

  @Column({
    type: 'enum',
    enum: ['disponible', 'agotado'],
    default: 'disponible',
  })
  estado_disponibilidad: string;

  @ManyToOne(() => Categoria, { eager: true })
  @JoinColumn({ name: 'categoria_id' })
  categoria: Categoria;

  @ManyToOne(() => Proveedor, { eager: true })
  @JoinColumn({ name: 'proveedor_id' })
  proveedor: Proveedor;

  @Column({ 
    name: 'stock', 
    type: 'int', 
    default: 0 
  })
  stock: number;

  @Column({ 
    name: 'umbral_minimo', 
    type: 'int', 
    default: 10 
  })
  umbral_minimo: number;
}
