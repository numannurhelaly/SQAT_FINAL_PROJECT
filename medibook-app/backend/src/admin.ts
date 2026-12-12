import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment, Department, Doctor, User } from './entities';
import { JwtGuard, Roles } from './guards';

@Controller('admin') @UseGuards(JwtGuard) @Roles('admin')
export class AdminController {
  constructor(
    @InjectRepository(User) private users: Repository<User>, @InjectRepository(Department) private deps: Repository<Department>,
    @InjectRepository(Doctor) private docs: Repository<Doctor>, @InjectRepository(Appointment) private ap: Repository<Appointment>) {}

  @Get('stats')
  async stats() {
    return { patients: await this.users.count({ where: { role: 'patient' } }), doctors: await this.docs.count(), departments: await this.deps.count(), appointments: await this.ap.count() };
  }
  @Get('appointments') appointments() { return this.ap.find({ order: { id: 'DESC' } }); }

  @Patch('appointments/:id/status')
  async status(@Param('id') id: string, @Body('status') status: string) {
    if (!['approved', 'rejected', 'completed'].includes(status)) throw new BadRequestException('Invalid status.');
    const a = await this.ap.findOne({ where: { id: Number(id) } });
    if (!a) throw new NotFoundException('Appointment not found.');
    a.status = status;
    return this.ap.save(a);
  }

  @Post('doctors')
  async addDoctor(@Body() b: { name: string; departmentId: number; schedule: string }) {
    const department = await this.deps.findOne({ where: { id: Number(b.departmentId) } });
    if (!b.name?.trim() || !department) throw new BadRequestException('Doctor name and department are required.');
    return this.docs.save(this.docs.create({ name: b.name.trim(), schedule: b.schedule, department }));
  }

  @Post('departments')
  async addDept(@Body('name') name: string) {
    if (!name?.trim()) throw new BadRequestException('Department name is required.');
    return this.deps.save(this.deps.create({ name: name.trim() }));
  }
  @Delete('departments/:id')
  async delDept(@Param('id') id: string) {
    if (await this.docs.count({ where: { department: { id: Number(id) } } })) throw new BadRequestException('Cannot remove a department that still has doctors.');
    await this.deps.delete(Number(id));
    return { ok: true };
  }

  @Get('patients') patients() { return this.users.find({ where: { role: 'patient' }, order: { id: 'ASC' } }); }
  @Patch('patients/:id/toggle')
  async toggle(@Param('id') id: string) {
    const u = await this.users.findOne({ where: { id: Number(id), role: 'patient' } });
    if (!u) throw new NotFoundException('Patient not found.');
    u.active = !u.active;
    return this.users.save(u);
  }
}
