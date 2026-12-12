import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { Appointment, Department, Doctor, User } from './entities';
import { AuthController, AuthService } from './auth';
import { DirectoryController } from './directory';
import { AppointmentsController } from './appointments';
import { AdminController } from './admin';
import { SeedService } from './seed';

const db: any = process.env.DATABASE_URL
  ? { url: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } }
  : { host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 5432, username: process.env.DB_USER || 'postgres', password: process.env.DB_PASS || 'postgres', database: process.env.DB_NAME || 'medibook' };

@Module({
  imports: [
    TypeOrmModule.forRoot({ type: 'postgres', ...db, entities: [User, Department, Doctor, Appointment], synchronize: true }),
    TypeOrmModule.forFeature([User, Department, Doctor, Appointment]),
    JwtModule.register({ global: true, secret: process.env.JWT_SECRET || 'dev-secret', signOptions: { expiresIn: '2h' } }),
  ],
  controllers: [AuthController, DirectoryController, AppointmentsController, AdminController],
  providers: [AuthService, SeedService],
})
export class AppModule {}
