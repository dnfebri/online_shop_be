import { User } from 'src/entities/user.entity';

export class UserResetPasswordEvent {
  data: User;

  constructor(user: User) {
    this.data = user;
  }
}
