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
    // ← AGREGA ID ÚNICO
    @PrimaryGeneratedColumn()
    id: number;

    // ← Mantén las claves foráneas (pero NO como primary)
    @ManyToOne(() => Orden_Compra, {eager: true})
    @JoinColumn({ name: 'orden_compra_id' })
    ordenCompra: Orden_Compra;

    @ManyToOne(() => Producto, {eager: true})
    @JoinColumn({ name: 'producto_id' })
    producto: Producto;

    @Column({ name: 'cantidad_solicitada', type: 'int' })
    cantidadSolicitada: number;

    // ← AGREGA SUBTOTAL (para cálculos)
    // @Column({
    //   name: 'subtotal',
    //   type: 'decimal',
    //   precision: 12,
    //   scale: 2,
    //   nullable: true
    // })
    // subtotal: number;
  }
