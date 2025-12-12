import {
  Entity, 
  Column, 
  PrimaryGeneratedColumn 
} from 'typeorm';
import { OneToMany } from 'typeorm';
import { Producto } from 'src/producto/entity/producto.entity';

@Entity()
export class Proveedor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  nombre: string;

  @Column({ length: 50, nullable: true })
  telefono: string;

  @Column({ length: 255, nullable: true })
  email: string;

  @Column({ length: 255, nullable: true })
  direccion: string;

  @OneToMany(() => Producto, producto => producto.proveedor)
  productos: Producto[];
}
