import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, LessThan, Repository } from 'typeorm';
import { Producto } from '../producto/entity/producto.entity';
import { Lote } from './entity/lote.entity';
import { CreateLote } from './entity/dtos/CreateLote.dto';
import { UpdateLote } from './entity/dtos/UpdateLote.dto';
import { Usuario } from 'src/usuario/entity/usuario.entity';
import { In } from 'typeorm';
import { Alerta } from 'src/alerta/entity/alerta.entity';
import { PaginationQueryDto } from 'src/common/dto/paginationQuery.dto';
import { paginate } from 'src/common/helpers/pagination.helper';

@Injectable()
export class LoteService {
  constructor(
    @InjectRepository(Lote)
    private loteRepository: Repository<Lote>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Alerta)
    private alertaRepository: Repository<Alerta>,
  ) { }

  async findAll(query: PaginationQueryDto) {
    return await paginate(this.loteRepository, {
      query,
      allowedSearchableFields: [
        'codigoLote',
        'producto.nombre',
        'producto.descripcion',
      ],
      relations: ['producto'],
      defaultSortField: 'id',
      useQueryBuilder: true,
    });
  }

  async actualizarVencidos() {
    const hoy = new Date();
    const lotes = await this.loteRepository.find({
      where: { esta_vencido: false },
    });

    const lotesVencidos: Lote[] = [];
    for (const lote of lotes) {
      const fechaVenc = new Date(lote.fechaVencimiento);
      if (fechaVenc <= hoy) {
        lote.esta_vencido = true;
        await this.loteRepository.save(lote);
        lotesVencidos.push(lote);
      }
    }
    return {
      message: `${lotesVencidos.length} lotes marcados como vencidos`,
      lotesVencidos,
    };
  }

  // async getAlertasProximosAVencimiento() {
  //   const hoy = new Date();
  //   const fechaLimite = new Date();
  //   fechaLimite.setDate(fechaLimite.getDate() + 7);

  //   const lotes = await this.loteRepository.find({
  //     where: {
  //       fechaVencimiento: Between(hoy, fechaLimite),
  //       esta_vencido: false,
  //     },
  //     relations: ['producto'],
  //   });

  //   return {
  //     message: `${lotes.length} lotes próximos a vencer`,
  //     lotes,
  //   };
  // }

  async getAll() {
    return await this.loteRepository.find({ relations: ['producto'] });
  }

  async getLotesVencidos() {
    return this.loteRepository.find({
      where: { esta_vencido: true },
      relations: ['producto'],
    });
  }

  // async getLotesProximosaVencer(diasAntes = 7) {
  //   const hoy = new Date();
  //   const fechaLimite = new Date();
  //   fechaLimite.setDate(fechaLimite.getDate() + diasAntes);

  //   const lotes = await this.loteRepository.find({
  //     where: {
  //       fechaVencimiento: LessThan(fechaLimite),
  //       esta_vencido: false,
  //     },
  //     relations: ['producto'],
  //   });
  //   const MS_POR_DIA = 1000 * 60 * 60 * 24;
  //   const lotesConDias = lotes.map((lote) => ({
  //     ...lote,
  //     dias_restantes: Math.ceil(
  //       (lote.fechaVencimiento.getTime() - hoy.getTime()) / MS_POR_DIA,
  //     ),
  //   }));
  //   return {
  //     message: `${lotes.length} lotes próximos a vencer`,
  //     lotes: lotesConDias,
  //   };
  // }

  async delete(idLote: number) {
    const lote = await this.loteRepository.findOneBy({
      id: idLote,
    });

    if (!lote) throw new NotFoundException('Lote no registrado');

    const producto = await this.productoRepository.findOneBy({
      id: lote?.producto.id,
    });

    if (!producto) throw new NotFoundException('Producto no registrado');

    producto.stock = producto.stock - lote.cantidad;
    await this.productoRepository.save(producto);
    return await this.loteRepository.delete(idLote);
  }

  async update(idLote: number, body: UpdateLote) {
    const loteAEncontrar = await this.loteRepository.findOneBy({ id: idLote });
    if (!loteAEncontrar) throw new NotFoundException('Lote no registrado');

    const cantidadVieja = loteAEncontrar.cantidad;

    const { producto_id, ...prod } = body;
    Object.assign(loteAEncontrar, prod);

    const productoAEncontrar = await this.productoRepository.findOne({
      where: { id: producto_id },
    });
    if (!productoAEncontrar)
      throw new NotFoundException('Producto no registrado');

    loteAEncontrar.producto = productoAEncontrar;

    productoAEncontrar.stock = productoAEncontrar.stock - cantidadVieja;
    productoAEncontrar.stock = productoAEncontrar.stock + body.cantidad;
    await this.productoRepository.save(productoAEncontrar);

    loteAEncontrar.cantidad = body.cantidad;
    await this.loteRepository.save(loteAEncontrar);

    return loteAEncontrar;
  }

  async create(body: CreateLote) {
    const producto = await this.productoRepository.findOneBy({ id: body.producto_id, });

    if (!producto) {
      throw new NotFoundException(`El producto con ID '${body.producto_id}' no existe.`,
      );
    }

    const lote = this.loteRepository.create({
      codigoLote: body.codigoLote,
      fechaVencimiento: body.fechaVencimiento,
      cantidad: body.cantidad,
      producto,
    });
    producto.stock = producto.stock + body.cantidad;
    await this.productoRepository.save(producto);
    return await this.loteRepository.save(lote);
  }

  async checkLotesVencidos() {

    for (const lote of await this.loteRepository.find()) {
      const fechaVenc = new Date(lote.fechaVencimiento);
      const hoy = new Date();
      if (fechaVenc <= hoy && lote.esta_vencido == false) {
        lote.esta_vencido = true;

        const usuarios = await this.usuarioRepository.find({
          where: {
            rol: {
              nombre: In(['Admin', 'Almacen'])
            }
          },
          relations: ['rol']
        });
        for (const usuario of usuarios) {
          const alerta = this.alertaRepository.create({
            titulo: `Lote vencido: ${lote.codigoLote}`,
            descripcion: `El lote con código ${lote.codigoLote} del producto ${lote.producto.nombre} ha vencido el ${lote.fechaVencimiento.toDateString()}.`,
            usuario_Id: usuario.id
          });
          await this.alertaRepository.save(alerta);
        }
        await this.loteRepository.save(lote);
      }
    }
    return { message: 'Lotes vencidos actualizados correctamente.' };
  }

  async reporteCompletoLotes() {
    const lotes = await this.loteRepository.find({ relations: ['producto', 'producto.categoria', 'producto.proveedor'] }); // asegurar que las relaciones estén cargadas
    const hoy = new Date();
  
    const detalle = lotes.map(lote => {
    const diasParaVencer = lote.fechaVencimiento
      ? Math.ceil((lote.fechaVencimiento.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

      let estadoStock = 'normal';
      if (lote.cantidad <= lote.producto.umbral_minimo) estadoStock = 'critico';
      else if (lote.cantidad > lote.producto.umbral_minimo * 5) estadoStock = 'excedente';

      return {
        id: lote.id,
        codigoLote: lote.codigoLote,
        producto: {
          id: lote.producto.id,
          nombre: lote.producto.nombre,
          categoria: lote.producto.categoria,
          precio: lote.producto.precio,
          proveedor: {
            id: lote.producto.proveedor.id,
            nombre: lote.producto.proveedor.nombre,
            telefono: lote.producto.proveedor.telefono,
            email: lote.producto.proveedor.email
          }
        },
        cantidad: lote.cantidad,
        subtotal: lote.cantidad * Number(lote.producto.precio),
        fechaIngreso: lote.fechaIngreso,
        fechaVencimiento: lote.fechaVencimiento,
        diasParaVencer,
        estaVencido: lote.esta_vencido,
        vencePronto: diasParaVencer !== null && diasParaVencer <= 30 && diasParaVencer >= 0,
        estadoStock,
      };
    });
 
    const resumen = {
      totalLotes: lotes.length,
      totalProductos: new Set(lotes.map(l => l.producto.id)).size,
      totalUnidades: lotes.reduce((acc, l) => acc + l.cantidad, 0),
      totalUnidadesVencidas: lotes
        .filter(l => l.esta_vencido)
        .reduce((acc, l) => acc + l.cantidad, 0),
      lotesVencidos: lotes.filter(l => l.esta_vencido).length,
      lotesVencenPronto: detalle.filter(d => d.vencePronto).length,
      productosConBajoStock: detalle
        .filter(d => d.estadoStock === 'critico')
        .map(d => d.producto.nombre),
      valorTotalInventario: detalle.reduce((acc, d) => acc + d.subtotal, 0),
      unidadesPorProducto: detalle.reduce((acc, d) => {
        acc[d.producto.nombre] = (acc[d.producto.nombre] || 0) + d.cantidad;
        return acc;
      }, {} as Record<string, number>),
      promedioDiasParaVencer: detalle
        .filter(d => d.diasParaVencer !== null)
        .reduce((acc, d) => acc + d.diasParaVencer, 0) / detalle.filter(d => d.diasParaVencer !== null).length
    };

    return {
      resumen,
      detalle
    };
  }
}
