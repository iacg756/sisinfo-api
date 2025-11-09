import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolController } from './rol.controller';
import { RolService } from './rol.service';
import { Rol } from './entity/rol.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([Rol]),
  ],
  controllers: [RolController],
  providers: [RolService],
  exports: [TypeOrmModule]
})
export class RolModule {}