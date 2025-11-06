import { DataSource } from 'typeorm';
import { User } from './users/entity/user.entity';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username:  'root',
  password: 'Santiamen123',
  database: 'mimysqldb',
  entities: [User],
  migrations: ['src/migrations/*.ts'], 
  synchronize: false, 
  logging: false,
});