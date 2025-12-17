
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DeepPartial, DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';

import { Rol } from '../rol/entity/rol.entity';
import { Usuario } from '../usuario/entity/usuario.entity'; // Kept for repository token, though unused in logic
import { Proveedor } from '../proveedor/entity/proveedor.entity';
import { Categoria } from '../categoria/entity/categoria.entity';
import { Producto } from '../producto/entity/producto.entity';
import { Lote } from '../lote/entity/lote.entity';
import { Cupon_Descuento } from '../cupon_descuento/entity/cupon_descuento.entity';
import { Orden_Compra } from '../orden_compra/entity/orden_compra.entity';
import { Detalle_Orden_Compra } from '../detalle_orden_compra/entity/detalle_orden_compra.entity';
import { VentaPos } from '../VentaPos/entity/VentaPos.entity';
import { DetalleVentaPos } from '../DetalleVentaPos/entity/DetalleVentaPos.entity';
import { Carrito_Compra } from '../carrito_compra/entity/carrito_compra.entity';
import { Detalle_Carrito } from '../detalle_carrito/entity/detalle_carrito.entity';
import { HashingService } from 'src/common/hashing/hashing.service';
import { Role } from '../common/enums/role.enum';
import { Zona_Geografica } from '../zona_geografica/entity/zona_geografica.entity';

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
  const carritoRepo = app.get<Repository<Carrito_Compra>>(getRepositoryToken(Carrito_Compra));
  const detalleCarritoRepo = app.get<Repository<Detalle_Carrito>>(getRepositoryToken(Detalle_Carrito));
  const zonaRepo = app.get<Repository<Zona_Geografica>>(getRepositoryToken(Zona_Geografica));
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
      detalleCarritoRepo,
      carritoRepo,
      detalleOrdenCompraRepo,
      ordenCompraRepo,
      cuponRepo,
      loteRepo,
      productoRepo,
      categoriaRepo,
      proveedorRepo,
      usuarioRepo,
      rolRepo,
      zonaRepo,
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
    { nombre: Role.ADMIN, descripcion: 'Administrador del sistema' },
    { nombre: Role.VENTAS, descripcion: 'Ventas de la tienda' },
    { nombre: Role.CLIENTE, descripcion: 'Cliente de la tienda' },
    { nombre: Role.ALMACEN, descripcion: 'Encargado de almacen' },
    { nombre: Role.REPARTIDOR, descripcion: 'Encargado de repartos' },
    { nombre: Role.SOPORTE, descripcion: 'Encargado de soporte' },
  ]);
  console.log('Roles seeded');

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
      foto_url: `https://picsum.photos/seed/${i + 1}/800/800`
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

  // Seed Usuarios
  const password = await hashingService.hash('123456');
  const usuarios: DeepPartial<Usuario>[] = [];

  for (const role of roles) {
    usuarios.push({
      ci: faker.string.numeric(8),
      email: faker.internet.email(),
      passwordHash: password,
      nombre: faker.person.fullName(),
      telefono: faker.phone.number(),
      direccion: faker.location.streetAddress(),
      rol: role,
      creadoEn: new Date(),
    });
  }

  // Seed Specific Users
  const specificPassword = await hashingService.hash('123456789');
  const alejandroHash = '$2b$10$JoXKacAVB3VjPWCYheY0sOU70vHQlgeD48Y9qcscN9bn4KghMSlVa';

  // Alejandro
  const adminRole = roles.find((r) => r.nombre === Role.ADMIN);
  if (adminRole) {
    usuarios.push({
      ci: faker.string.numeric(8),
      email: 'alejandro.castro.0520@gmail.com',
      passwordHash: alejandroHash,
      nombre: 'Alejandro Castro',
      telefono: faker.phone.number(),
      direccion: faker.location.streetAddress(),
      rol: adminRole,
      creadoEn: new Date(),
    });
    // Admin generic
    usuarios.push({
      ci: faker.string.numeric(8),
      email: 'admin@gmail.com',
      passwordHash: specificPassword,
      nombre: 'Admin User',
      telefono: faker.phone.number(),
      direccion: faker.location.streetAddress(),
      rol: adminRole,
      creadoEn: new Date(),
    });
  }

  // Other Roles
  const specificUsers = [
    { email: 'repartidor@gmail.com', role: Role.REPARTIDOR },
    { email: 'ventas@gmail.com', role: Role.VENTAS },
    { email: 'cliente@gmail.com', role: Role.CLIENTE },
    { email: 'almacen@gmail.com', role: Role.ALMACEN },
    { email: 'soporte@gmail.com', role: Role.SOPORTE },
  ];

  for (const user of specificUsers) {
    const role = roles.find((r) => r.nombre === user.role);
    if (role) {
      usuarios.push({
        ci: faker.string.numeric(8),
        email: user.email,
        passwordHash: specificPassword,
        nombre: `${user.role} User`,
        telefono: faker.phone.number(),
        direccion: faker.location.streetAddress(),
        rol: role,
        creadoEn: new Date(),
      });
    }
  }
  // Create some extra clients
  const clienteRole = roles.find((r) => r.nombre === Role.CLIENTE);
  if (clienteRole) {
    for (let i = 0; i < 5; i++) {
      usuarios.push({
        ci: faker.string.numeric(8),
        email: faker.internet.email(),
        passwordHash: password,
        nombre: faker.person.fullName(),
        telefono: faker.phone.number(),
        direccion: faker.location.streetAddress(),
        rol: clienteRole,
        creadoEn: new Date(),
      });
    }
  }

  const createdUsuarios = await usuarioRepo.save(usuarios);
  console.log('Usuarios seeded');

  // Seed Carritos
  const carritos: DeepPartial<Carrito_Compra>[] = [];
  for (const usuario of createdUsuarios) {
    carritos.push({
      usuario_id: usuario,
    });
  }
  await carritoRepo.save(carritos);
  console.log('Carritos seeded');

  // Seed Cupones
  const cupones: DeepPartial<Cupon_Descuento>[] = [];
  for (let i = 0; i < 5; i++) {
    cupones.push({
      codigo: faker.string.alphanumeric(8).toUpperCase(),
      valor: parseFloat(faker.commerce.price({ min: 5, max: 50, dec: 2 })),
      es_porcentaje: faker.datatype.boolean(),
      fecha_vencimiento: faker.date.future(),
      usos_disponibles: faker.number.int({ min: 10, max: 100 }),
    });
  }
  await cuponRepo.save(cupones);
  console.log('Cupones seeded');

  // Seed Zona Geografica
  const zonas: DeepPartial<Zona_Geografica>[] = [
    { distancia: 1000, costo_envio: 10 },
    { distancia: 2000, costo_envio: 20 },
    { distancia: 3000, costo_envio: 30 },
    { distancia: 4000, costo_envio: 40 },
    { distancia: 5000, costo_envio: 50 },
  ];
  await zonaRepo.save(zonas);
  console.log('Zonas Geograficas seeded');

  console.log('Database seeding finished.');

  await app.close();
}

bootstrap();
