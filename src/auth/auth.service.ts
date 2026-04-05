import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { Coach } from '../coaches/entities/coach.entity';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Coach.name) private coachModel: Model<Coach>,
    private jwtService: JwtService,
  ) {}

  async register(registerInput: RegisterInput): Promise<{ token: string; coach: Coach }> {
    const { email, password, name, gymName } = registerInput;

    const existing = await this.coachModel.findOne({ email });
    if (existing) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const coach = new this.coachModel({
      email,
      password: hashedPassword,
      name,
      gymName,
    });
    await coach.save();

    const token = this.jwtService.sign({ sub: coach._id, email: coach.email });
    return { token, coach };
  }

  async login(loginInput: LoginInput): Promise<{ token: string; coach: Coach }> {
    const { email, password } = loginInput;

    const coach = await this.coachModel.findOne({ email });
    if (!coach) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, coach.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const token = this.jwtService.sign({ sub: coach._id, email: coach.email });
    return { token, coach };
  }

  async validateJwtUser(userId: string): Promise<Coach | null> {
    return this.coachModel.findById(userId);
  }
}
