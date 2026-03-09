import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
// import { EmailService } from './email.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    // private emailService: EmailService,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Tạo user mới (không xác thực email)
    const user = await this.userModel.create({
      email: registerDto.email,
      password: hashedPassword,
      fullName: registerDto.fullName,
      provider: 'local',
    });

    return {
      message: 'Registration successful.',
      email: user.email,
    };

  }

  async googleLogin(req: any) {
    if (!req.user) {
      throw new UnauthorizedException('No user from google');
    }

    const { googleId, email, fullName, avatar } = req.user;

    // Kiểm tra xem user đã tồn tại chưa
    let user = await this.userModel.findOne({
      $or: [{ googleId }, { email }],
    });

    if (user) {
      // Cập nhật thông tin nếu cần
      if (!user.googleId && user.provider === 'local') {
        // Link existing local account with Google
        user.googleId = googleId;
        user.provider = 'google';
        if (avatar) user.avatar = avatar;
        await user.save();
      }
    } else {
      // Tạo user mới
      user = await this.userModel.create({
        googleId,
        email,
        fullName,
        avatar,
        provider: 'google',
        password: crypto.randomBytes(32).toString('hex'), // Random password
      });
    }

    const payload = { email: user.email, sub: user.id, role: user.role };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }
  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return {
      access_token: this.jwtService.sign({ email: user.email, sub: user.id, role: user.role }),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }
}
