import { Injectable } from "@nestjs/common";
import { Alerta } from "./entity/alerta.entity";
import { CreateAlerta } from "./entity/dtos/CreateAlerta.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class AlertaService{
    constructor(
        @InjectRepository(Alerta)
        private readonly alertaRepository: Repository<Alerta>
    ) {}

    async getAllAlertas(){
        return await this.alertaRepository.find();
    }

    async gerOneAlerta(id:number){
        const alerta = await this.alertaRepository.findOneBy({alerta_Id: id});
        if(!alerta) throw new Error('Alerta no encontrada.');
        return alerta;
    }

    async createAlerta(body: CreateAlerta){
        const exist = await this.alertaRepository.findOneBy({titulo: body.titulo});
        if(exist) throw new Error('Ya existe una alerta con ese título.');

        const nuevaAlerta = this.alertaRepository.create({
            titulo: body.titulo,
            descripcion: body.descripcion
        });
        return await this.alertaRepository.save(nuevaAlerta);
    }

    async deleteAlerta(id:number){
        const alerta = await this.alertaRepository.findOneBy({alerta_Id: id});
        if(!alerta) throw new Error('Alerta no encontrada.');

        return await this.alertaRepository.remove(alerta);
    }
}