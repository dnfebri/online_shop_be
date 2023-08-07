import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WithdrawStatus } from 'src/enums';
import { Withdraw } from 'src/entities/withdraw.entity';
import { UpdateWithdrawDto } from './dto/update-withdraw.dto';
import { FileService } from 'src/core/file/file.service';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class WithdrawService {
  constructor(
    @InjectRepository(Withdraw)
    private WithdrawRepository: Repository<Withdraw>,
    private fileService: FileService,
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

  async findOne(id: number): Promise<NullableType<Withdraw>> {
    return await this.WithdrawRepository.findOne({
      select: {
        user: {
          id: true,
          name: true,
          status: true,
          phone: true,
          email: true,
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
          amount: true,
          before: true,
          after: true,
        },
      },
      where: { id },
      relations: { user: { membership: true }, balance_mutation: true },
    });
  }

  async paid(payload: UpdateWithdrawDto, id: number): Promise<Withdraw> {
    const withdraw = await this.WithdrawRepository.findOne({ where: { id } });

    if (!withdraw) throw new BadRequestException('invalid withdraw');

    if (payload.file) {
      const upload = await this.fileService.upload(payload.file, 'withdraw');
      withdraw.file = upload.key;
    }

    withdraw.status = WithdrawStatus.COMPLETED;

    return await withdraw.save();
  }
}
