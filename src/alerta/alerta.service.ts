import { Injectable,NotFoundException } from "@nestjs/common";
import { Alerta } from "./entity/alerta.entity";
import { CreateAlerta } from "./entity/dtos/CreateAlerta.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class AlertaService {
    constructor(
        @InjectRepository(Alerta)
        private readonly alertaRepository: Repository<Alerta>
    ) { }

    async getAllAlertas() {
        return await this.alertaRepository.find();
    }

    async getAlertaByUser(idUser: number) {
        const alerta = await this.alertaRepository.find({ where: { usuario_Id: idUser } });
        return alerta;
    }

    async getOneAlerta(id: number) {
        const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id });
        if (!alerta) throw new NotFoundException('Alerta no encontrada.');
        return alerta;
    }

    async createAlerta(body: CreateAlerta) {
        const exist = await this.alertaRepository.findOneBy({ titulo: body.titulo });
        if (exist) return;

        const nuevaAlerta = this.alertaRepository.create({
            titulo: body.titulo,
            descripcion: body.descripcion,
            usuario_Id:body.usuario_Id
        });
        return await this.alertaRepository.save(nuevaAlerta);
    }

    async deleteAlerta(id: number) {
        const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id });
        if (!alerta) throw new NotFoundException('Alerta no encontrada.');
        return await this.alertaRepository.remove(alerta);
    }

    async deleteAlertaFromUsuario(id_usuario: number, id_alerta: number) {
        const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id_alerta, usuario_Id: id_usuario });
        if (!alerta) throw new NotFoundException('Alerta no encontrada.');
        return await this.alertaRepository.remove(alerta);
    }
}