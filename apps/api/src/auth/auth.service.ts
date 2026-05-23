import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, RegisterResponceDto } from './dto/register.dto';
import { LoginDto, LoginResponseDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ApiReturnDataPromise, errorResponse, InvalidCredentialsResponse, sucessResponse, UserNotFoundResponse } from 'src/response.interceptor';
import { registerResponseDtoSchema } from '@repo/dto/auth/register';
import { loginResponseDtoSchema } from '@repo/dto/auth/login';

export type AbstructUser = {
    id: number;
    userName: string;
    createdAt: Date;
}

/**
 * Service managing authentication, user registration, and validation logic.
 */
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ) { }

    /**
     * Registers a new user in the system.
     * @param registerDto - Data for creating the new user.
     * @returns The newly created user object (excluding the password).
     * @throws ConflictException if the username is already taken.
     */
    async register(registerDto: RegisterDto): ApiReturnDataPromise<RegisterResponceDto> {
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
        return sucessResponse(registerResponseDtoSchema.parse(result), 201);
    }
    /**
     * Validates a user's credentials.
     * @param username - The username provided during login.
     * @param passwordhash - The plain text password provided during login.
     * @returns The user object (excluding the password) if validation is successful.
     * @throws UnauthorizedException if the user is not found or the password does not match.
     */
    async validateUser(username: string, passwordhash: string): ApiReturnDataPromise<AbstructUser> {
        const user = await this.prisma.user.findUnique({
            where: { userName: username },
        });
        if (!user) {
            return UserNotFoundResponse;
        }
        const isPasswordValid = await bcrypt.compare(passwordhash, user.password);
        if (!isPasswordValid) {
            return InvalidCredentialsResponse;
        }
        const { password: _, ...result } = user;
        return sucessResponse(result);
    }

    /**
     * Authenticates a user and generates a JWT.
     * @param loginDto - Login credentials (username and password).
     * @returns An object containing the JWT access token and user ID.
     */
    async login(loginDto: LoginDto): ApiReturnDataPromise<LoginResponseDto> {
        const user = await this.validateUser(loginDto.userName, loginDto.password)
        if (user.error) {
            return errorResponse(user.error, user.status);
        }
        const safeUser = user.data!!;

        const payload = {
            userName: safeUser.userName,
            userId: safeUser.id,
        };

        const token = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_SECRET,
            expiresIn: (process.env.JWT_EXPIRATION || '1d') as any,
        });

        return sucessResponse(loginResponseDtoSchema.parse({ access_token: token, userid: safeUser.id }), 200);
    }

}