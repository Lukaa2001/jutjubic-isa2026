import crypto from 'crypto';
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/hash';
import { signToken } from '../utils/jwt';
import { EmailService } from './email.service';
import { ApiError } from '../utils/apiError';

interface RegisterInput {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  address: string;
}

export class AuthService {
  static async register(input: RegisterInput) {
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, { username: input.username }],
      },
    });

    if (existing) {
      if (existing.email === input.email) {
        throw new ApiError(409, 'Email already registered');
      }
      throw new ApiError(409, 'Username already taken');
    }

    const passwordHash = await hashPassword(input.password);
    const activationToken = crypto.randomUUID();

    const user = await prisma.user.create({
      data: {
        email: input.email,
        username: input.username,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        address: input.address,
        activationToken,
      },
    });

    const previewUrl = await EmailService.sendActivationEmail(input.email, activationToken);

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      message: 'Registration successful. Please check your email to activate your account.',
      emailPreviewUrl: previewUrl,
    };
  }

  static async activate(token: string) {
    const user = await prisma.user.findUnique({
      where: { activationToken: token },
    });

    if (!user) {
      throw new ApiError(400, 'Invalid or already used activation token');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isActive: true,
        activationToken: null,
      },
    });

    return { message: 'Account activated successfully' };
  }

  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Account not activated. Please check your email.');
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const token = signToken({ userId: user.id, email: user.email });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  static async getMe(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        address: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }
}
