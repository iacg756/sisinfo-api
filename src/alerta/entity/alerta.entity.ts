import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Alerta {
  @PrimaryGeneratedColumn()
  alerta_Id: number;

  @Column({ length: 255 })
  titulo: string;

  @Column({ length: 255 })
  descripcion: string;

  @Column({
    type: 'enum',
    enum: ['info', 'advertencia', 'critico', 'exito'],
    default: 'info',
  })
  tipo: string;

  @Column({ default: false })
  leido: boolean;

  @Column({ name: 'fecha_Creacion', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  fecha_Creacion: Date;

  @Column({ nullable: false })
  usuario_Id: number;
}