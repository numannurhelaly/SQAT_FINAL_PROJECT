import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @IsNotEmpty({ message: 'Full name is required.' }) name: string;
  @IsString() @IsNotEmpty({ message: 'Phone number is required.' }) phone: string;
  @IsEmail({}, { message: 'Enter a valid email address.' }) email: string;
  @IsString() @IsNotEmpty({ message: 'Address is required.' }) address: string;
  @IsString() @MinLength(8, { message: 'Password must be at least 8 characters.' }) password: string;
}
export class LoginDto {
  @IsEmail({}, { message: 'Enter a valid email address.' }) email: string;
  @IsString() @IsNotEmpty({ message: 'Password is required.' }) password: string;
}
export class BookDto {
  @IsInt({ message: 'Select a doctor.' }) doctorId: number;
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Select a valid date.' }) date: string;
  @IsString({ message: 'Select a time slot.' }) time: string;
  @IsOptional() @IsString() reason?: string;
}
