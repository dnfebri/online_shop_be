import { User } from 'src/entities/user.entity';

export class UserResetPasswordEvent {
  data: User;
  passcode: string;

  constructor(user: User, passcode: string) {
    this.data = user;
    this.passcode = passcode;
  }
}
