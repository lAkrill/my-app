import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
  ) {}

  async findOrCreate(name: string): Promise<Role> {
    let role = await this.rolesRepository.findOne({ where: { name } });
    if (!role) {
      role = this.rolesRepository.create({ name });
      await this.rolesRepository.save(role);
    }
    return role;
  }
}
