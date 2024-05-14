import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findOne(condition: EntityCondition<User>): Promise<NullableType<User>> {
    const user = await this.userRepository.findOne({ where: condition });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return user;
  }
}
