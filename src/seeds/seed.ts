
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DeepPartial, DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';

import { Rol } from '../rol/entity/rol.entity';
import { Usuario } from '../usuario/entity/usuario.entity';
import { Proveedor } from '../proveedor/entity/proveedor.entity';
import { Categoria } from '../categoria/entity/categoria.entity';
import { Producto } from '../producto/entity/producto.entity';
import { Lote } from '../lote/entity/lote.entity';
import { Cupon_Descuento } from '../cupon_descuento/entity/cupon_descuento.entity';
import { Orden_Compra } from '../orden_compra/entity/orden_compra.entity';
import { Detalle_Orden_Compra } from '../detalle_orden_compra/entity/detalle_orden_compra.entity';
import { VentaPos } from '../VentaPos/entity/VentaPos.entity';
import { DetalleVentaPos } from '../DetalleVentaPos/entity/DetalleVentaPos.entity';
import { HashingService } from 'src/common/hashing/hashing.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const rolRepo = app.get<Repository<Rol>>(getRepositoryToken(Rol));
  const usuarioRepo = app.get<Repository<Usuario>>(getRepositoryToken(Usuario));
  const proveedorRepo = app.get<Repository<Proveedor>>(getRepositoryToken(Proveedor));
  const categoriaRepo = app.get<Repository<Categoria>>(getRepositoryToken(Categoria));
  const productoRepo = app.get<Repository<Producto>>(getRepositoryToken(Producto));
  const loteRepo = app.get<Repository<Lote>>(getRepositoryToken(Lote));
  const cuponRepo = app.get<Repository<Cupon_Descuento>>(getRepositoryToken(Cupon_Descuento));
  const ordenCompraRepo = app.get<Repository<Orden_Compra>>(getRepositoryToken(Orden_Compra));
  const detalleOrdenCompraRepo = app.get<Repository<Detalle_Orden_Compra>>(getRepositoryToken(Detalle_Orden_Compra));
  const ventaPosRepo = app.get<Repository<VentaPos>>(getRepositoryToken(VentaPos));
  const detalleVentaPosRepo = app.get<Repository<DetalleVentaPos>>(getRepositoryToken(DetalleVentaPos));
  const hashingService = app.get<HashingService>(HashingService);

  console.log('Seeding database...');

  const dataSource = app.get(DataSource);
  const queryRunner = dataSource.createQueryRunner();

  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    await queryRunner.query('SET FOREIGN_KEY_CHECKS=0');

    const repositories = [
      detalleVentaPosRepo,
      ventaPosRepo,
      detalleOrdenCompraRepo,
      ordenCompraRepo,
      cuponRepo,
      loteRepo,
      productoRepo,
      categoriaRepo,
      proveedorRepo,
      usuarioRepo,
      rolRepo,
    ];

    for (const repository of repositories) {
      await queryRunner.manager.query(`TRUNCATE TABLE \`${repository.metadata.tableName}\`;`);
    }

    await queryRunner.query('SET FOREIGN_KEY_CHECKS=1');
    await queryRunner.commitTransaction();
  } catch (err) {
    console.error('Error clearing database:', err);
    await queryRunner.rollbackTransaction();
  } finally {
    await queryRunner.release();
  }


  // Seed Roles
  const roles = await rolRepo.save([
    { nombre: 'Admin', descripcion: 'Administrador del sistema' },
    { nombre: 'Vendedor', descripcion: 'Vendedor de la tienda' },
    { nombre: 'Cliente', descripcion: 'Cliente de la tienda' },
  ]);
  console.log('Roles seeded');

  // Seed Usuarios
  const passwordHash = await hashingService.hash('password123');
  const usuarios: DeepPartial<Usuario>[] = [];
  for (let i = 0; i < 10; i++) {
    usuarios.push({
      ci: faker.string.numeric(8),
      email: faker.internet.email(),
      passwordHash,
      nombre: faker.person.fullName(),
      telefono: faker.phone.number(),
      direccion: faker.location.streetAddress(),
      rol: roles[faker.number.int({ min: 1, max: 2 })], // Vendedor or Cliente
    });
  }
  const adminUser = {
      ci: faker.string.numeric(8),
      email: 'admin@example.com',
      passwordHash,
      nombre: 'Admin User',
      telefono: faker.phone.number(),
      direccion: faker.location.streetAddress(),
      rol: roles[0], // Admin
  };
  const createdUsers = await usuarioRepo.save([...usuarios, adminUser]);
  console.log('Usuarios seeded');

  // Seed Proveedores
  const proveedores: DeepPartial<Proveedor>[] = [];
  for (let i = 0; i < 5; i++) {
    proveedores.push({
      nombre: faker.company.name(),
      telefono: faker.phone.number(),
      email: faker.internet.email(),
      direccion: faker.location.streetAddress(),
    });
  }
  const createdProveedores = await proveedorRepo.save(proveedores);
  console.log('Proveedores seeded');

  // Seed Categorias
  const categorias: DeepPartial<Categoria>[] = [];
  for (let i = 0; i < 5; i++) {
    categorias.push({
      nombre: faker.commerce.department(),
      descripcion: faker.lorem.sentence(),
    });
  }
  const createdCategorias = await categoriaRepo.save(categorias);
  console.log('Categorias seeded');

  // Seed Productos
  const productos: DeepPartial<Producto>[] = [];
  for (let i = 0; i < 20; i++) {
    productos.push({
      codigo: faker.string.alphanumeric(10).toUpperCase(),
      nombre: faker.commerce.productName(),
      descripcion: faker.commerce.productDescription(),
      precio: parseFloat(faker.commerce.price({ min: 1, max: 1000, dec: 2 })),
      estado_disponibilidad: 'disponible',
      categoria: createdCategorias[faker.number.int({ min: 0, max: createdCategorias.length - 1 })],
      proveedor: createdProveedores[faker.number.int({ min: 0, max: createdProveedores.length - 1 })],
      stock: faker.number.int({ min: 0, max: 100 }),
      umbral_minimo: 10,
    });
  }
  const createdProductos = await productoRepo.save(productos);
  console.log('Productos seeded');

  // Seed Lotes
  const lotes: DeepPartial<Lote>[] = [];
  for (let i = 0; i < 10; i++) {
    lotes.push({
      producto: createdProductos[faker.number.int({ min: 0, max: createdProductos.length - 1 })],
      fechaVencimiento: faker.date.future(),
      cantidad: faker.number.int({ min: 10, max: 100 }),
      codigoLote: faker.string.alphanumeric(8),
    });
  }
  await loteRepo.save(lotes);
  console.log('Lotes seeded');

  // Seed Cupones de Descuento
  const cupones: DeepPartial<Cupon_Descuento>[] = [];
  for (let i = 0; i < 5; i++) {
    cupones.push({
      codigo: faker.string.alphanumeric(6).toUpperCase(),
      valor: faker.number.int({ min: 5, max: 50 }),
      es_porcentaje: faker.datatype.boolean(),
      fecha_vencimiento: faker.date.future(),
      usos_disponibles: faker.number.int({ min: 1, max: 100 }),
    });
  }
  await cuponRepo.save(cupones);
  console.log('Cupones de Descuento seeded');

  // Seed Ordenes de Compra
  for (let i = 0; i < 5; i++) {
    const proveedor = createdProveedores[faker.number.int({ min: 0, max: createdProveedores.length - 1 })];
    const orden = await ordenCompraRepo.save({
      proveedor: proveedor,
      estado: 'pendiente',
    });

    const detalles: DeepPartial<Detalle_Orden_Compra>[] = [];
    const usedProductIds = new Set<number>();
    const numDetalles = faker.number.int({ min: 1, max: 5 });
    for (let j = 0; j < numDetalles; j++) {
      let producto;
      do {
        producto = createdProductos[faker.number.int({ min: 0, max: createdProductos.length - 1 })];
      } while (usedProductIds.has(producto.id));
      usedProductIds.add(producto.id);
      
      detalles.push({
        ordenCompra: orden,
        producto: producto,
        cantidadSolicitada: faker.number.int({ min: 1, max: 20 }),
      });
    }
    await detalleOrdenCompraRepo.save(detalles);
  }
  console.log('Ordenes de Compra seeded');

  // Seed Ventas POS
  for (let i = 0; i < 10; i++) {
    const vendedor = createdUsers[faker.number.int({ min: 0, max: createdUsers.length - 1 })];
    const venta = await ventaPosRepo.save({
      vendedor: vendedor,
      total: 0,
    });

    const detalles: DeepPartial<DetalleVentaPos>[] = [];
    const usedProductIds = new Set<number>();
    let totalVenta = 0;
    const numDetalles = faker.number.int({ min: 1, max: 3 });
    for (let j = 0; j < numDetalles; j++) {
      let producto;
      do {
        producto = createdProductos[faker.number.int({ min: 0, max: createdProductos.length - 1 })];
      } while (usedProductIds.has(producto.id));
      usedProductIds.add(producto.id);

      const cantidad = faker.number.int({ min: 1, max: 5 });
      const precioUnitarioCongelado = parseFloat(producto.precio.toString());
      totalVenta += cantidad * precioUnitarioCongelado;
      
      detalles.push({
        ventaPosId: venta.id,
        productoId: producto.id,
        ventaPos: venta,
        producto: producto,
        cantidad: cantidad,
        precioUnitarioCongelado: precioUnitarioCongelado,
      });
    }
    await detalleVentaPosRepo.save(detalles);
    
    venta.total = totalVenta;
    await ventaPosRepo.save(venta);
  }
  console.log('Ventas POS seeded');

  console.log('Database seeding finished.');

  await app.close();
}

bootstrap();
