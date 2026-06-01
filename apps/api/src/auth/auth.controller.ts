import { Body, Controller, Post, HttpCode, HttpStatus, Get, Req, UseGuards, createParamDecorator, ExecutionContext, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse } from '@nestjs/swagger';
import { AbstructUser, AuthService } from './auth.service';
import { RegisterDto, RegisterResponceDto } from './dto/register.dto';
import { LoginDto, LoginResponseDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from './guards/optional-jwt-auth.guard';
import { RateLimit } from 'src/decorators/rate-limit.decorator';
import { SkipRateLimit } from 'src/decorators/skip-rate-limit.decorator';

/**
 * Custom decorator to extract the user object from the request context.
 */
export const GetUser = createParamDecorator(
    (data, ctx: ExecutionContext) => {
        const req = ctx.switchToHttp().getRequest();
        return req.user as AbstructUser;
    },
);
/**
 * Controller handling authentication endpoints such as registration and login.
 */
@RateLimit({
    limit: 5,
    ttlSeconds: 60,
})
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    /**
     * Registers a new user.
     * @param registerDto - Data transfer object containing user registration details.
     * @returns The created user object without the password.
     */
    @Post('register')
    @ApiCreatedResponse({ type: RegisterResponceDto })
    register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    /**
     * Authenticates a user and generates a JWT token.
     * @param loginDto - Data transfer object containing login credentials.
     * @returns An object containing the JWT access token and user ID.
     */
    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOkResponse({ type: LoginResponseDto })
    login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    /**
     * Retrieves the currently authenticated user's information.
     * @param user - The user object extracted from the JWT token.
     * @returns The user information.
     */
    @Get('whoami')
    @UseGuards(JwtAuthGuard)
    @SkipRateLimit()
    @ApiOkResponse({ type: RegisterResponceDto })
    whoami(@GetUser() user: any) {
        return user;
    }
}