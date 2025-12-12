import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Producto } from '../../producto/entity/producto.entity';

@Entity()
export class Lote {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Producto,{eager:true})
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ 
    name: 'fecha_ingreso', 
    type: 'datetime', 
    default: () => 'CURRENT_TIMESTAMP' 
  })
  fechaIngreso: Date;

  @Column({ 
    name: 'fecha_vencimiento', 
    type: 'datetime', 
    nullable: true 
  })
  fechaVencimiento: Date;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ default: false })
  esta_vencido: boolean; 
  
  @Column({ name: 'codigo_lote' })
  codigoLote:string;
}
