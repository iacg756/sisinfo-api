import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import {User} from './entity/user.entity'
import { UserService } from './users.service';


@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: 'Santiamen123',
      database: 'mimysqldb',
      autoLoadEntities: true,
      synchronize: true,
      logging:true,
    }),
    TypeOrmModule.forFeature([User]),
  ],
  controllers: [UsersController],
  providers: [UserService],
})
export class UsersModule {}
