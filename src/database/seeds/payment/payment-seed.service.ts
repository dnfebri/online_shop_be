import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from 'src/entities/payment.entity';
import { PaymentGroup, PaymentProvider } from 'src/enums';
import { Repository } from 'typeorm';

@Injectable()
export class PaymentSeedService {
  constructor(
    @InjectRepository(Payment)
    private repository: Repository<Payment>,
  ) {}

  async run() {
    const count = await this.repository.count();

    if (count === 0) {
      await this.repository.save(
        this.repository.create([
          {
            provider: PaymentProvider.BALANCE,
            group: PaymentGroup.WALLET,
            name: 'Saldo',
            code: 'BALANCE',
            fee_flat: 0,
            fee_percentage: 0,
            min_amount: 0,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Central Asia',
            code: 'BCA',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 50000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Rakyat Indonesia',
            code: 'BRI',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Mandiri',
            code: 'MANDIRI',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Permata',
            code: 'PERMATA',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Negara Indonesia',
            code: 'BNI',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 50000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank CIMB',
            code: 'CIMB',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Development Bank of Singapore',
            code: 'DBS',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Jabar Banten',
            code: 'BJB',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 2000000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Neo Commerce',
            code: 'BNC',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.VIRTUAL_ACCOUNT,
            name: 'Bank Sahabat Sampoerna',
            code: 'SAHABAT_SAMPOERNA',
            fee_flat: 4500,
            fee_percentage: 0,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.QRIS,
            name: 'QRIS',
            code: 'QRIS',
            fee_flat: 700,
            fee_percentage: 0.7,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.E_WALLET,
            name: 'OVO',
            code: 'ID_OVO',
            fee_flat: 0,
            fee_percentage: 1.5,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.E_WALLET,
            name: 'Dana',
            code: 'ID_DANA',
            fee_flat: 0,
            fee_percentage: 1.5,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.E_WALLET,
            name: 'LinkAja',
            code: 'ID_LINKAJA',
            fee_flat: 0,
            fee_percentage: 1.5,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.E_WALLET,
            name: 'ShoopePay',
            code: 'ID_SHOPEEPAY',
            fee_flat: 0,
            fee_percentage: 2,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.E_WALLET,
            name: 'AstraPay',
            code: 'ID_ASTRAPAY',
            fee_flat: 0,
            fee_percentage: 1.5,
            min_amount: 10000,
            max_amount: 100000000,
          },
          {
            provider: PaymentProvider.XENDIT,
            group: PaymentGroup.E_WALLET,
            name: 'JeniusPay',
            code: 'ID_JENIUSPAY',
            fee_flat: 0,
            fee_percentage: 2.0,
            min_amount: 10000,
            max_amount: 100000000,
          },
        ]),
      );
    }
  }
}
