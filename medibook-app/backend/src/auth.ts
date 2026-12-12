import { Body, ConflictException, Controller, ForbiddenException, Injectable, Post, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private users: Repository<User>, private jwt: JwtService) {}

  async register(d: RegisterDto) {
    const email = d.email.toLowerCase();
    if (await this.users.findOne({ where: { email } })) throw new ConflictException('This email is already registered.');
    const u = this.users.create({ name: d.name, phone: d.phone, email, address: d.address, role: 'patient', password: await bcrypt.hash(d.password, 10) });
    await this.users.save(u);
    return { message: 'Registration successful. Please log in.' };
  }

  async login(d: LoginDto) {
    const u = await this.users.createQueryBuilder('u').addSelect('u.password').where('u.email = :e', { e: d.email.toLowerCase() }).getOne();
    if (!u || !(await bcrypt.compare(d.password, u.password))) throw new UnauthorizedException('Invalid email or password.');
    if (!u.active) throw new ForbiddenException('This account is deactivated.');
    const user = { id: u.id, name: u.name, role: u.role };
    return { token: this.jwt.sign(user), user };
  }
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}
  @Post('register') register(@Body() d: RegisterDto) { return this.auth.register(d); }
  @Post('login') login(@Body() d: LoginDto) { return this.auth.login(d); }
}
