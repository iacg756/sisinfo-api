import { DataSource } from 'typeorm';
import { Usuario } from './usuario/entity/usuario.entity';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DATABASE_HOST,
  port: 3306,
  username: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  entities: [Usuario],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  logging: false,
});
