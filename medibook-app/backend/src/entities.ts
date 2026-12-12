import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  @Column() phone: string;
  @Column({ unique: true }) email: string;
  @Column() address: string;
  @Column({ select: false }) password: string;
  @Column({ default: 'patient' }) role: string;
  @Column({ default: true }) active: boolean;
}

@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) name: string;
}

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  @Column({ nullable: true }) schedule: string;
  @Column({ default: true }) active: boolean;
  @ManyToOne(() => Department, { eager: true }) department: Department;
}

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => User, { eager: true }) patient: User;
  @ManyToOne(() => Doctor, { eager: true }) doctor: Doctor;
  @Column({ name: 'appt_date', type: 'date' }) date: string;
  @Column({ name: 'appt_time' }) time: string;
  @Column({ nullable: true }) reason: string;
  @Column({ default: 'pending' }) status: string; // pending, approved, rejected, cancelled, completed
}
