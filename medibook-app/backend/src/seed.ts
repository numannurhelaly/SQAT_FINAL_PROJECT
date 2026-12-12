import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Appointment, Department, Doctor, User } from './entities';

// Fills an empty PostgreSQL database with the sample data on first start.
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(@InjectRepository(User) private u: Repository<User>, @InjectRepository(Department) private d: Repository<Department>,
    @InjectRepository(Doctor) private doc: Repository<Doctor>, @InjectRepository(Appointment) private a: Repository<Appointment>) {}

  async onApplicationBootstrap() {
    if (await this.u.count()) return;
    const password = await bcrypt.hash('12345678', 10);
    const people = [['Admin', '01700000000', 'admin', 'admin'], ['Numan', '01811111111', 'numan', 'patient'], ['Nur', '01822222222', 'nur', 'patient'], ['Helaly', '01833333333', 'helaly', 'patient'], ['Sumya', '01844444444', 'sumya', 'patient'], ['Afroz', '01855555555', 'afroz', 'patient'], ['Bristy', '01866666666', 'bristy', 'patient']];
    const users = await this.u.save(people.map((p) => this.u.create({ name: p[0], phone: p[1], email: p[2] + '@gmail.com', address: 'Dhaka', role: p[3], password })));
    const deps = await this.d.save(['Cardiology', 'Neurology', 'Medicine', 'Pediatrics', 'Orthopedics', 'Gynecology', 'Dermatology', 'ENT'].map((name) => this.d.create({ name })));
    const dn = (n: string) => deps.find((x) => x.name === n);
    const docs = await this.doc.save([['Dr. Tanvir Ahmed', 'Cardiology', 'Sun to Thu, 9:00 AM to 1:00 PM'], ['Dr. Farhana Islam', 'Neurology', 'Sat to Wed, 10:00 AM to 2:00 PM'], ['Dr. Mahmudul Hasan', 'Medicine', 'Sat to Wed, 5:00 PM to 9:00 PM'], ['Dr. Nasrin Sultana', 'Pediatrics', 'Sun to Thu, 4:00 PM to 8:00 PM'], ['Dr. Rafiqul Karim', 'Orthopedics', 'Sat to Thu, 9:00 AM to 12:00 PM'], ['Dr. Shamima Akter', 'Gynecology', 'Sun to Thu, 3:00 PM to 7:00 PM']].map((x) => this.doc.create({ name: x[0], department: dn(x[1]), schedule: x[2] })));
    const un = (n: string) => users.find((x) => x.name === n);
    const dc = (n: string) => docs.find((x) => x.name === n);
    const rows = [['Nur', 'Dr. Tanvir Ahmed', '2026-12-02', '10:00', 'Blood pressure check.', 'completed'], ['Numan', 'Dr. Mahmudul Hasan', '2026-12-03', '17:00', 'Fever and cough.', 'completed'], ['Numan', 'Dr. Farhana Islam', '2026-12-18', '11:00', 'Frequent headaches.', 'pending'], ['Bristy', 'Dr. Shamima Akter', '2026-12-10', '18:00', 'Routine checkup.', 'completed'], ['Afroz', 'Dr. Rafiqul Karim', '2026-12-15', '09:30', 'Knee pain.', 'pending'], ['Sumya', 'Dr. Nasrin Sultana', '2026-12-12', '16:00', 'Child vaccination.', 'cancelled'], ['Helaly', 'Dr. Mahmudul Hasan', '2026-12-13', '17:00', 'Stomach pain.', 'approved'], ['Nur', 'Dr. Farhana Islam', '2026-12-14', '11:00', 'Dizziness.', 'pending'], ['Numan', 'Dr. Tanvir Ahmed', '2026-12-14', '10:00', 'Chest pain when climbing stairs.', 'approved']];
    for (const r of rows) await this.a.save(this.a.create({ patient: un(r[0]), doctor: dc(r[1]), date: r[2], time: r[3], reason: r[4], status: r[5] }));
    console.log('Sample data created: 7 users, 8 departments, 6 doctors, 9 appointments');
  }
}
