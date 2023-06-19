import { User } from 'src/entities/user.entity';

export class UserRegisteredEvent {
  data: User;

  constructor(user: User) {
    this.data = user;
  }
}
