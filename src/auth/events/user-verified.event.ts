import { User } from 'src/entities/user.entity';

export class UserVerifiedEvent {
  data: User;

  constructor(user: User) {
    this.data = user;
  }
}
