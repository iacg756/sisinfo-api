
import { Controller, Get ,Post,Body} from '@nestjs/common';
import { User } from './entity/user.entity';
import { UserService } from './users.service';
@Controller('users')
export class UsersController {
  constructor(private readonly userService:UserService) {}

  @Get()
  findAll() {
    return this.userService.getAll();
  }
  @Post()
  async createUser(@Body() body: Partial<User>) {

    return this.userService.create(body);
  }
}
