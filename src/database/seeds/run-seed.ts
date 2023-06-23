import { NestFactory } from '@nestjs/core';
import { NotificationTemplateSeedService } from './notification-template/notification-template-seed.service';
import { AdminSeedService } from './admin/admin-seed.service';
import { SeedModule } from './seed.module';
import { UserSeedService } from './user/user-seed.service';
import { CategorySeedService } from './category/category-seed.service';
import { ProductSeedService } from './product/product-seed.service';
import { ProductVariantSeedService } from './product-variant/product-variant-seed.service';

const runSeed = async () => {
  const app = await NestFactory.create(SeedModule);

  // run
  await app.get(UserSeedService).run();

  await app.get(AdminSeedService).run();

  await app.get(CategorySeedService).run();
  await app.get(ProductSeedService).run();
  await app.get(ProductVariantSeedService).run();

  await app.get(NotificationTemplateSeedService).run();

  await app.close();
};

void runSeed();
