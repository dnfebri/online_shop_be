import { User } from 'src/app-store/user/entities/user.entity';

export class UserRegisteredEvent {
  data: User;

  constructor(user: User) {
    this.data = user;
  }
}
