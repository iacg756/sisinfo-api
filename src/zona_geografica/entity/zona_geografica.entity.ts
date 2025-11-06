import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Zona_Geografica {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  nombre: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  costo_envio: number;
}
