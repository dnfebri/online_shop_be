import { Module } from '@nestjs/common';
import { MailModule } from 'src/core/mail/mail.module';
import { AuthListener } from './listeners';
import { AuthAdminModule } from './auth-admin.module';
import { AuthUserModule } from './auth-user.module';

@Module({
  imports: [AuthAdminModule, AuthUserModule, MailModule],
  providers: [...AuthListener],
})
export class AuthModule {}
