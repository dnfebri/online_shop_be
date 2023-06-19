import { User } from 'src/app-store/user/entities/user.entity';

export class UserResetPasswordEvent {
  data: User;

  constructor(user: User) {
    this.data = user;
  }
}
