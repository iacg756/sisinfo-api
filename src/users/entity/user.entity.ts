import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  nombre: string;
  @Column({ unique: true })
  email: string;
  @Column({ select: false })
  passwordHash: string;
  @Column()
  telf: number;
  @Column()
  direccion: string;
}
