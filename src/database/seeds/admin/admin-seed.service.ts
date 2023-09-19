import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RoleService } from 'src/app-backoffice/role/role.service';
import { Admin } from 'src/entities/admin.entity';
import { PERMISSIONS } from 'src/enums';
import { Repository } from 'typeorm';

@Injectable()
export class AdminSeedService {
  constructor(
    @InjectRepository(Admin)
    private repository: Repository<Admin>,
    private roleService: RoleService,
  ) {}

  async run() {
    const count = await this.repository.count();

    if (count === 0) {
      const role = await this.roleService.create({
        name: 'Super Admin',
        permissions: Object.values(PERMISSIONS),
      });
      await this.repository.save(
        this.repository.create({
          name: 'Super Admin',
          email: 'super@magnercare.com',
          password: '8J5DFAuFP89H0MAuF1GGWP',
          role,
        }),
      );
    }
  }
}
