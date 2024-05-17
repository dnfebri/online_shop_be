import { CartModule } from 'src/app-store/cart/cart.module';
import { GuestModule } from './guest/guest.module';
import { RegionModule } from './region/region.module';
import { UserModule } from './user/user.module';

export const BackLinkModules = [
  UserModule,
  GuestModule,
  RegionModule,
  CartModule,
];
