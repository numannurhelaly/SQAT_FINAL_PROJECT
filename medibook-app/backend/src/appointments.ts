import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Appointment, Doctor, User } from './entities';
import { BookDto } from './dto';
import { JwtGuard, Roles } from './guards';

export const SLOTS = ['09:00', '09:30', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });

@Controller('appointments')
export class AppointmentsController {
  constructor(@InjectRepository(Appointment) private ap: Repository<Appointment>, @InjectRepository(Doctor) private docs: Repository<Doctor>) {}

  @Get('slots')
  async slots(@Query('doctor') doctor: string, @Query('date') date: string) {
    const rows = await this.ap.find({ where: { doctor: { id: Number(doctor) }, date, status: In(['pending', 'approved']) } });
    return { all: SLOTS, taken: rows.map((r) => r.time) };
  }

  @Post() @UseGuards(JwtGuard) @Roles('patient')
  async book(@Req() req, @Body() b: BookDto) {
    if (b.date < today()) throw new BadRequestException('You cannot book a past date.');
    if (!SLOTS.includes(b.time)) throw new BadRequestException('Choose a valid time slot.');
    const doctor = await this.docs.findOne({ where: { id: b.doctorId, active: true } });
    if (!doctor) throw new NotFoundException('Doctor not found.');
    const taken = await this.ap.findOne({ where: { doctor: { id: doctor.id }, date: b.date, time: b.time, status: In(['pending', 'approved']) } });
    if (taken) throw new ConflictException('This slot is already booked. Please choose another.');
    return this.ap.save(this.ap.create({ patient: { id: req.user.id } as User, doctor, date: b.date, time: b.time, reason: b.reason, status: 'pending' }));
  }

  @Get('mine') @UseGuards(JwtGuard) @Roles('patient')
  mine(@Req() req) {
    return this.ap.find({ where: { patient: { id: req.user.id } }, order: { date: 'ASC', time: 'ASC' } });
  }

  @Patch(':id/cancel') @UseGuards(JwtGuard) @Roles('patient')
  async cancel(@Req() req, @Param('id') id: string) {
    const a = await this.ap.findOne({ where: { id: Number(id), patient: { id: req.user.id } } });
    if (!a) throw new NotFoundException('Appointment not found.');
    if (!['pending', 'approved'].includes(a.status)) throw new BadRequestException('This appointment cannot be cancelled.');
    a.status = 'cancelled';
    return this.ap.save(a);
  }
}
