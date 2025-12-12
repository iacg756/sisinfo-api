import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn 
} from 'typeorm';

@Entity()
export class Cupon_Descuento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  codigo: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  valor: number;

  @Column({ type: 'tinyint', width: 1, default: false })
  es_porcentaje: boolean;

  @Column({ type: 'datetime', nullable: true })
  fecha_vencimiento: Date;

  @Column({ type: 'int', nullable: true })
  usos_disponibles: number;
}
