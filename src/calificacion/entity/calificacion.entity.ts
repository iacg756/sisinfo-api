import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Pedido } from '../../pedido/entity/pedido.entity';

@Entity()
export class Calificacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'int',
    comment: 'Se espera un valor de 1 a 5',
  })
  puntaje: number;

  @Column({
    type: 'text',
    nullable: true,
  })
  comentario: string;

  @CreateDateColumn({
    name: 'creado_en',
    type: 'timestamp',
  })
  creadoEn: Date;

  @OneToOne(() => Pedido, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;
}
