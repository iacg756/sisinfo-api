import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, JoinColumn } from 'typeorm';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { Mensaje } from 'src/soporte/entity/mensaje.entity';

export enum EstadoSala {
    PENDIENTE = 'pendiente',
    EN_PROCESO = 'en_proceso',
    CERRADO = 'cerrado',
}

@Entity()
export class SalaChat {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Usuario, { eager: true })
    @JoinColumn({ name: 'cliente_id' })
    cliente: Usuario;

    @ManyToOne(() => Usuario, { eager: true, nullable: true })
    @JoinColumn({ name: 'soporte_id' })
    soporte: Usuario;

    @Column({
        type: 'enum',
        enum: EstadoSala,
        default: EstadoSala.PENDIENTE,
    })
    estado: EstadoSala;

    @OneToMany(() => Mensaje, (mensaje) => mensaje.sala)
    mensajes: Mensaje[];

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;
}