import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WithdrawStatus } from 'src/enums';
import { Withdraw } from 'src/entities/withdraw.entity';

@Injectable()
export class WithdrawService {
  constructor(
    @InjectRepository(Withdraw)
    private WithdrawRepository: Repository<Withdraw>,
  ) {}

  async findAll(option: {
    limit: number;
    page: number;
    user_id?: string;
    reference?: string;
    status?: WithdrawStatus;
  }): Promise<Withdraw[]> {
    return await this.WithdrawRepository.find({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      select: {
        user: {
          id: true,
          name: true,
          membership: {
            bank_name: true,
            account_number: true,
            owner: true,
            passbook: true,
          },
        },
        balance_mutation: {
          id: true,
          reference: true,
        },
      },
      where: {
        balance_mutation: { reference: option.reference },
        status: option.status,
        user: { id: option.user_id },
      },
      relations: { user: { membership: true }, balance_mutation: true },
      order: { id: 'DESC' },
    });
  }
}
