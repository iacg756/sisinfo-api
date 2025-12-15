import { 
  Injectable,
  NotFoundException ,
  BadRequestException,
  ForbiddenException
} from "@nestjs/common";
import { Alerta } from "./entity/alerta.entity";
import { CreateAlerta } from "./entity/dtos/CreateAlerta.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Role } from "src/common/enums/role.enum";

@Injectable()
export class AlertaService {
  constructor(
    @InjectRepository(Alerta)
    private readonly alertaRepository: Repository<Alerta>
  ) { }

  async getAllAlertas(): Promise<Alerta[]> {
    return await this.alertaRepository.find();
  }

  async getAlertaByUsuario(userId: number): Promise<Alerta[]> {
    const alerta = await this.alertaRepository.find({ where: { usuario_Id: userId } });
    return alerta;
  }

  async getOneAlerta(id: number,userId: number,role: Role): Promise<Alerta> {
    const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id });
    if (!alerta) {
      throw new NotFoundException('Alerta no encontrada');
    }
    if (role !== Role.ADMIN && alerta.usuario_Id !== userId) {
      throw new ForbiddenException('No tienes acceso a esta alerta',);
    }

    return alerta;
  }

  async createAlerta(body: CreateAlerta, userId: number, role: Role): Promise<Alerta> {
    if (role !== Role.ADMIN) {
      throw new ForbiddenException( 'Solo el administrador puede crear alertas',);
    }

    const exist = await this.alertaRepository.findOneBy({ titulo: body.titulo ,usuario_Id: userId,});
    if (exist) throw new BadRequestException('Ya existe una alerta con este título');

    const nuevaAlerta = this.alertaRepository.create({
      ...body,
      usuario_Id:userId,
    });
    return await this.alertaRepository.save(nuevaAlerta);
  }

  async deleteAlerta(id: number, role: Role): Promise<Alerta> {
    if (role !== Role.ADMIN) {
      throw new ForbiddenException('Solo el administrador puede eliminar alertas');
    }
    const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id });
    if (!alerta) {
      throw new NotFoundException('Alerta no encontrada');
    }
    return await this.alertaRepository.remove(alerta);
  }

  async deleteAlertaFromUsuario(userId: number, id_alerta: number): Promise<Alerta> {
    const alerta = await this.alertaRepository.findOneBy({ alerta_Id: id_alerta, usuario_Id: userId });
    if (!alerta) throw new NotFoundException('Alerta no encontrada.');
    return await this.alertaRepository.remove(alerta);
  }
}