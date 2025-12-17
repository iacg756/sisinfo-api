import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { SalaChat } from './sala_chat.entity';
import { Usuario } from 'src/usuario/entity/usuario.entity';

@Entity()
export class Mensaje {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => SalaChat, (sala) => sala.mensajes, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'sala_id' })
    sala: SalaChat;

    @ManyToOne(() => Usuario, { eager: true })
    @JoinColumn({ name: 'emisor_id' })
    emisor: Usuario;

    @Column({ type: 'text' })
    contenido: string;

    @Column({ default: false })
    leido: boolean;

    @CreateDateColumn()
    fecha_envio: Date;
}