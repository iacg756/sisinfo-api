import { 
  Entity, 
  JoinColumn, 
  OneToOne, 
  PrimaryGeneratedColumn, 
  OneToMany 
} from 'typeorm';
import { Usuario } from '../../usuario/entity/usuario.entity';
import { Detalle_Carrito } from 'src/detalle_carrito/entity/detalle_carrito.entity';

@Entity()
export class Carrito_Compra {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Usuario, {eager:true})
  @JoinColumn({ name: 'usuario_id' })
  usuario_id: Usuario;

  @OneToMany(() => Detalle_Carrito, (detalle) => detalle.carrito)
  detalles: Detalle_Carrito[];
}
