import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users/users.controller';
import {User} from './users/entity/user.entity'
import { UserService } from './users/users.service';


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
  controllers: [AppController,UsersController],
  providers: [AppService,UserService],
})
export class AppModule {}
