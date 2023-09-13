import { User } from 'src/entities/user.entity';

export class UserVerifiedEvent {
  data: User;
  token: string;

  constructor(user: User, token: string) {
    this.data = user;
    this.token = token;
  }
}
