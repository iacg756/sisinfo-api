import { 
  Entity, 
  PrimaryColumn, 
  ManyToOne, 
  JoinColumn 
} from 'typeorm';
import { Producto } from '../../producto/entity/producto.entity';
import { Proveedor } from '../../proveedor/entity/proveedor.entity';

@Entity()
export class Suministro_Producto {
  @PrimaryColumn({ name: 'producto_id' })
  productoId: number;

  @PrimaryColumn({ name: 'proveedor_id' })
  proveedorId: number;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @ManyToOne(() => Proveedor)
  @JoinColumn({ name: 'proveedor_id' })
  proveedor: Proveedor;
}
