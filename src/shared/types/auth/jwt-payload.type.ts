import { User } from '../../../entities/user.entity';

export type JwtPayloadType = Pick<User, 'id'> & {
  iat: number;
  exp: number;
  type: 'session' | 'token';
};
