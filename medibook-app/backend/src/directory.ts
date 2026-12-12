import { Controller, Get, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department, Doctor } from './entities';

// Public pages: departments and doctor directory with search and filter.
@Controller()
export class DirectoryController {
  constructor(@InjectRepository(Department) private deps: Repository<Department>, @InjectRepository(Doctor) private docs: Repository<Doctor>) {}

  @Get('departments')
  async departments() {
    const deps = await this.deps.find({ order: { name: 'ASC' } });
    const docs = await this.docs.find({ where: { active: true } });
    return deps.map((d) => ({ ...d, doctors: docs.filter((x) => x.department.id === d.id).length }));
  }

  @Get('doctors')
  doctors(@Query('q') q = '', @Query('dept') dept?: string) {
    const qb = this.docs.createQueryBuilder('d').leftJoinAndSelect('d.department', 'p')
      .where('d.active = true').andWhere('LOWER(d.name) LIKE :q', { q: `%${q.toLowerCase()}%` });
    if (Number(dept)) qb.andWhere('p.id = :dp', { dp: Number(dept) });
    return qb.orderBy('d.id', 'ASC').getMany();
  }
}
