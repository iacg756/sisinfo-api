  import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    ManyToOne,
    JoinColumn,
  } from 'typeorm';
  import { Orden_Compra } from '../../orden_compra/entity/orden_compra.entity';
  import { Producto } from '../../producto/entity/producto.entity';

  @Entity()
  export class Detalle_Orden_Compra {

    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Orden_Compra, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'orden_compra_id' })
    ordenCompra: Orden_Compra;

    @ManyToOne(() => Producto, { onDelete: 'SET NULL', nullable: true })
    @JoinColumn({ name: 'producto_id' })
    producto: Producto;

    @Column({ 
      name: 'cantidad_solicitada', 
      type: 'int' , 
      default: 1
    })
    cantidadSolicitada: number;

    @Column({
       name: 'sub_total',
       type: 'decimal',
       precision: 12,
       scale: 2,
       default: 0,
       nullable: true
     })
     subtotal: number;
  }
