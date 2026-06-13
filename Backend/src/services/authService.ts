import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import { config } from '../config';
import { User, Role, OtpVerification } from '../models';
import { AppError } from '../middleware/errorHandler';
import { JwtPayload, UserRole } from '../types';
import { notificationService } from './notificationService';
import { generateSecureOtp, hashToken, compareTokenHash } from '../utils/crypto';
import { sanitizeFields } from '../utils/sanitize';

const SALT_ROUNDS = 12;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;

/** In-memory lockout tracker — use Redis in multi-instance production deployments. */
const loginAttempts = new Map<string, { count: number; lockedUntil?: Date }>();

function generateTokens(payload: JwtPayload) {
  const accessToken = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn } as jwt.SignOptions);
  const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn } as jwt.SignOptions);
  return { accessToken, refreshToken };
}

function checkLoginLockout(identifier: string): void {
  const record = loginAttempts.get(identifier);
  if (record?.lockedUntil && record.lockedUntil > new Date()) {
    throw new AppError(`Account temporarily locked. Try again after ${LOCKOUT_MINUTES} minutes.`, 429);
  }
}

function recordFailedLogin(identifier: string): void {
  const record = loginAttempts.get(identifier) || { count: 0 };
  record.count += 1;
  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    record.lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
    record.count = 0;
  }
  loginAttempts.set(identifier, record);
}

function clearLoginAttempts(identifier: string): void {
  loginAttempts.delete(identifier);
}

export const authService = {
  async register(data: { fullName: string; email: string; mobile: string; password: string }) {
    const clean = sanitizeFields(data, ['fullName', 'email', 'mobile']);

    const existing = await User.findOne({
      where: { [Op.or]: [{ Email: clean.email }, { Mobile: clean.mobile }] },
    });
    if (existing) throw new AppError('Email or mobile already registered', 409);

    const citizenRole = await Role.findOne({ where: { RoleName: UserRole.CITIZEN } });
    if (!citizenRole) throw new AppError('Citizen role not configured', 500);

    const passwordHash = await bcrypt.hash(clean.password, SALT_ROUNDS);
    const user = await User.create({
      RoleId: citizenRole.RoleId,
      FullName: clean.fullName,
      Email: clean.email.toLowerCase(),
      Mobile: clean.mobile,
      PasswordHash: passwordHash,
      // OTP disabled — citizens can log in immediately after registration
      IsEmailVerified: config.auth.disableOtp,
      IsMobileVerified: config.auth.disableOtp,
    });

    if (!config.auth.disableOtp) {
      const otp = generateSecureOtp();
      await OtpVerification.create({
        UserId: user.UserId,
        Mobile: clean.mobile,
        Email: clean.email,
        OtpCode: otp,
        Purpose: 'REGISTRATION',
        ExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });
      notificationService.sendOtp(clean.mobile, clean.email, otp).catch(() => {});
      return { userId: user.UserId, message: 'Registration successful. Please verify OTP.' };
    }

    return { userId: user.UserId, message: 'Registration successful. You can log in now.' };
  },

  async verifyOtp(data: { mobile?: string; email?: string; otp: string; purpose: string }) {
    const otpRecord = await OtpVerification.findOne({
      where: {
        OtpCode: data.otp,
        Purpose: data.purpose,
        IsUsed: false,
        ExpiresAt: { [Op.gt]: new Date() },
        ...(data.mobile ? { Mobile: data.mobile } : {}),
        ...(data.email ? { Email: data.email } : {}),
      },
      order: [['CreatedAt', 'DESC']],
    });

    if (!otpRecord) throw new AppError('Invalid or expired OTP', 400);

    otpRecord.IsUsed = true;
    await otpRecord.save();

    if (otpRecord.UserId) {
      const user = await User.findByPk(otpRecord.UserId);
      if (user) {
        if (otpRecord.Mobile) user.IsMobileVerified = true;
        if (otpRecord.Email) user.IsEmailVerified = true;
        await user.save();
      }
    }

    return { message: 'OTP verified successfully' };
  },

  async login(identifier: string, password: string) {
    const normalizedId = identifier.trim().toLowerCase();
    checkLoginLockout(normalizedId);

    const user = await User.findOne({
      where: {
        [Op.or]: [{ Email: normalizedId }, { Mobile: identifier.trim() }],
        IsActive: true,
      },
      include: [{ model: Role, as: 'role' }],
    });

    if (!user) {
      recordFailedLogin(normalizedId);
      throw new AppError('Invalid credentials', 401);
    }

    const valid = await bcrypt.compare(password, user.PasswordHash);
    if (!valid) {
      recordFailedLogin(normalizedId);
      throw new AppError('Invalid credentials', 401);
    }

    const role = (user as User & { role: Role }).role;

    // OTP gate only when OTP verification is enabled
    if (!config.auth.disableOtp && role.RoleName === UserRole.CITIZEN && !user.IsMobileVerified) {
      throw new AppError('Please verify your mobile number via OTP before logging in', 403);
    }

    clearLoginAttempts(normalizedId);

    const payload: JwtPayload = {
      userId: user.UserId,
      email: user.Email,
      role: role.RoleName as UserRole,
      departmentId: user.DepartmentId,
    };

    const tokens = generateTokens(payload);
    const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Store hashed refresh token — plaintext never persisted
    user.RefreshToken = await hashToken(tokens.refreshToken);
    user.RefreshTokenExpiry = refreshExpiry;
    user.LastLoginAt = new Date();
    await user.save();

    return {
      ...tokens,
      user: {
        userId: user.UserId,
        fullName: user.FullName,
        email: user.Email,
        mobile: user.Mobile,
        role: role.RoleName,
        departmentId: user.DepartmentId,
      },
    };
  },

  async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret) as JwtPayload;
      const user = await User.findByPk(decoded.userId);

      if (!user || !user.RefreshToken || !user.RefreshTokenExpiry || user.RefreshTokenExpiry < new Date()) {
        throw new AppError('Invalid refresh token', 401);
      }

      const tokenValid = await compareTokenHash(token, user.RefreshToken);
      if (!tokenValid) throw new AppError('Invalid refresh token', 401);

      const payload: JwtPayload = {
        userId: user.UserId,
        email: user.Email,
        role: decoded.role,
        departmentId: user.DepartmentId,
      };

      const tokens = generateTokens(payload);
      user.RefreshToken = await hashToken(tokens.refreshToken);
      user.RefreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await user.save();

      return tokens;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Invalid refresh token', 401);
    }
  },

  async logout(userId: number) {
    await User.update({ RefreshToken: undefined, RefreshTokenExpiry: undefined }, { where: { UserId: userId } });
  },

  async sendOtp(mobile?: string, email?: string) {
    const otp = generateSecureOtp();
    await OtpVerification.create({
      Mobile: mobile,
      Email: email,
      OtpCode: otp,
      Purpose: 'LOGIN',
      ExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });
    notificationService.sendOtp(mobile, email, otp).catch(() => {});
    return { message: 'OTP sent successfully' };
  },
};
