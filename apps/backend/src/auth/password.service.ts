import { Injectable, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PasswordService {
  private readonly SALT_ROUNDS = 10;
  private readonly PASSWORD_HISTORY_LIMIT = 5;

  constructor(private prisma: PrismaService) {}

  /**
   * Hash a password
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Verify a password against a hash
   */
  async verifyPassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Validate password against policies
   */
  validatePassword(password: string): void {
    if (!password) {
      throw new BadRequestException('Password is required');
    }

    if (password.length < 8) {
      throw new BadRequestException(
        'Password must be at least 8 characters long',
      );
    }

    if (!/[A-Z]/.test(password)) {
      throw new BadRequestException(
        'Password must contain at least one uppercase letter',
      );
    }

    if (!/[a-z]/.test(password)) {
      throw new BadRequestException(
        'Password must contain at least one lowercase letter',
      );
    }

    if (!/[0-9]/.test(password)) {
      throw new BadRequestException(
        'Password must contain at least one number',
      );
    }
  }

  /**
   * Check if password was used recently (last 5 passwords)
   */
  async isPasswordInHistory(
    userId: string,
    newPassword: string,
  ): Promise<boolean> {
    // In a production system, you would store password history
    // For now, this is a placeholder
    // You would query a password_history table and check against last 5 hashes
    return false;
  }

  /**
   * Save password to history
   */
  async savePasswordToHistory(userId: string, passwordHash: string): Promise<void> {
    // In a production system, you would:
    // 1. Insert new password hash into password_history table
    // 2. Delete old entries beyond PASSWORD_HISTORY_LIMIT
    // This is a placeholder for the implementation
  }
}

