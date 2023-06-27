import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationTemplate } from 'src/entities/notification-template.entity';
import { NOTIFICATION_TEMPLATE } from 'src/enums';
import { Repository } from 'typeorm';

@Injectable()
export class NotificationTemplateUserSeedService {
  constructor(
    @InjectRepository(NotificationTemplate)
    private repository: Repository<NotificationTemplate>,
  ) {}

  async run() {
    // User Registered Template
    const userRegister = await this.repository.findOne({
      where: {
        key: NOTIFICATION_TEMPLATE.USER_REGISTER,
      },
    });

    if (!userRegister) {
      await this.repository.save(
        this.repository.create({
          key: NOTIFICATION_TEMPLATE.USER_REGISTER,
          template:
            'OTP Code - [passcode] adalah kode untuk verifikasi pengguna. PENTING: Mohon tidak menyebarkan kode ke orang lain atau pihak admin, demi keamanan akun.',
        }),
      );
    }

    // User Registered Template
    const userVerified = await this.repository.findOne({
      where: {
        key: NOTIFICATION_TEMPLATE.USER_VERIFIED,
      },
    });

    if (!userVerified) {
      await this.repository.save(
        this.repository.create({
          key: NOTIFICATION_TEMPLATE.USER_VERIFIED,
          template: 'Akun berhasil diaktivasi.',
        }),
      );
    }

    // User reset password Template
    const userResetPassword = await this.repository.findOne({
      where: {
        key: NOTIFICATION_TEMPLATE.USER_RESET_PASSWORD,
      },
    });

    if (!userResetPassword) {
      await this.repository.save(
        this.repository.create({
          key: NOTIFICATION_TEMPLATE.USER_RESET_PASSWORD,
          template:
            'OTP Code - [passcode] adalah kode untuk melakukan reset password. PENTING: Mohon tidak menyebarkan kode ke orang lain atau pihak admin, demi keamanan akun.',
        }),
      );
    }
  }
}
