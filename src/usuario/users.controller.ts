import { Controller, Delete, Get, Param } from '@nestjs/common';
import { UserService } from './users.service';

@Controller('usuario')
export class UsersController {
  constructor(private readonly userService: UserService) {}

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
