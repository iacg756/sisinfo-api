import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn 
} from 'typeorm';
@Entity()
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

}
