
import { Controller, Get ,Post,Body, Delete, Param} from '@nestjs/common';
import { User } from './entity/user.entity';
import { UserService } from './users.service';
@Controller('users')
export class UsersController {
  constructor(private readonly userService:UserService) {}

  @Get()
  findAll() {
    return this.userService.getAll();
  }
  //@Post()
  //async createUser(@Body() body: Partial<User>) {

    //return this.userService.create(body);
  //}

  @Delete(':id')
  async deleteUser(@Param('id') id: number) {
    return this.userService.delete(id);
  }
}
