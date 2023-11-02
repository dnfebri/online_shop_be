import { User } from 'src/entities/user.entity';

export class MembershipActivatedEvent {
  data: User;

  constructor(user: User) {
    this.data = user;
  }
}
