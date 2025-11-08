import { Entity, Column, PrimaryGeneratedColumn ,OneToMany} from 'typeorm';
import { Producto } from 'src/producto/entity/producto.entity';
@Entity()
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @OneToMany(() => Producto, producto => producto.categoria)
  productos: Producto[];
}
