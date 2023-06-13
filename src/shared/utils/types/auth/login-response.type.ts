import { User } from '../../../../app-store/user/entities/user.entity';

export type LoginResponseType = Readonly<{
  token: string;
  user: User;
}>;
