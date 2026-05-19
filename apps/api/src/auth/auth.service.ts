import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ) { }

    async register(registerDto: RegisterDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { userName: registerDto.userName },
        });

        if (existingUser) {
            throw new ConflictException('User already exists');
        }

        const hashedPassword = await bcrypt.hash(registerDto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                userName: registerDto.userName,
                password: hashedPassword,
            },
        });

        const { password, ...result } = user;
        return result;
    }
    async validateUser(username: string, passwordhash: string) {
        const user = await this.prisma.user.findUnique({
            where: { userName: username },
        });
        if (!user) {
            throw new UnauthorizedException('Invalid username or password');
        }
        const isPasswordValid = await bcrypt.compare(passwordhash, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid username or password');
        }
        const { password: _, ...result } = user;
        return result;
    }

    async login(loginDto: LoginDto) {
        const user = await this.validateUser(loginDto.userName, loginDto.password)

        const payload = {
            userName: user.userName,
            userId: user.id,
        };

        const token = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_SECRET,
            expiresIn: (process.env.JWT_EXPIRATION || '1d') as any,
        });

        return {
            access_token: token,
            userid: user.id,
        };
    }
}