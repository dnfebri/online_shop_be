import { User } from 'src/entities/user.entity';

export class UserActivatedEvent {
  data: User;

  constructor(user: User) {
    this.data = user;
  }
}
