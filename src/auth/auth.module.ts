import { Module } from '@nestjs/common';
import { MailModule } from 'src/core/mail/mail.module';
import { AuthListener } from './listeners';
import { NotificationTemplateModule } from 'src/app-backoffice/notification-template/notifications-template.module';
import { AuthAdminModule } from './auth-admin.module';
import { AuthUserModule } from './auth-user.module';

@Module({
  imports: [
    AuthAdminModule,
    AuthUserModule,
    MailModule,
    NotificationTemplateModule,
  ],
  providers: [...AuthListener],
})
export class AuthModule {}
