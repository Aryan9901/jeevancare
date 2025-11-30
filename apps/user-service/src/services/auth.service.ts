import { getPrismaClient } from '@aarogya/database';
import { RedisCache } from '@aarogya/database';
import { hashPassword, comparePassword } from '../utils/password.util';
import { generateTokenPair, verifyRefreshToken, TokenPayload } from '../utils/jwt.util';
import { RegisterInput, LoginInput } from '../validators/auth.validator';
import { MFAService } from './mfa.service';

const prisma = getPrismaClient();
const redis = RedisCache.getInstance();
const mfaService = new MFAService();

const REFRESH_TOKEN_PREFIX = 'refresh_token:';
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds
const MFA_PENDING_PREFIX = 'mfa_pending:';
const MFA_PENDING_TTL = 5 * 60; // 5 minutes

export class AuthService {
  /**
   * Register a new user
   * @param input - Registration data
   * @returns User data and tokens
   */
  async register(input: RegisterInput) {
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, ...(input.phone ? [{ phone: input.phone }] : [])],
      },
    });

    if (existingUser) {
      throw new Error('User with this email or phone already exists');
    }

    // Hash password
    const passwordHash = await hashPassword(input.password);

    // Create user and profile in a transaction
    const user = await prisma.$transaction(async (tx) => {
      // Create user
      const newUser = await tx.user.create({
        data: {
          email: input.email,
          phone: input.phone,
          passwordHash,
          role: input.role,
          isVerified: false,
        },
      });

      // Create user profile
      await tx.userProfile.create({
        data: {
          userId: newUser.id,
          firstName: input.firstName,
          lastName: input.lastName,
          dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
          gender: input.gender || null,
          languagePreference: input.languagePreference || 'en',
        },
      });

      // Note: Role-specific profiles (doctor/facilitator) will be created
      // separately after registration when additional required information is provided

      return newUser;
    });

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    const tokens = generateTokenPair(tokenPayload);

    // Store refresh token in Redis
    await redis.set(`${REFRESH_TOKEN_PREFIX}${user.id}`, tokens.refreshToken, REFRESH_TOKEN_TTL);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
      tokens,
    };
  }

  /**
   * Login user with email and password
   * @param input - Login credentials
   * @returns User data and tokens, or MFA required status
   */
  async login(input: LoginInput) {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        profile: true,
      },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await comparePassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Check if MFA is required for doctors and facilitators
    const requiresMFA = user.mfaEnabled && (user.role === 'doctor' || user.role === 'facilitator');

    if (requiresMFA) {
      // Store pending login session in Redis
      const pendingSessionId = `${user.id}_${Date.now()}`;
      await redis.set(
        `${MFA_PENDING_PREFIX}${pendingSessionId}`,
        JSON.stringify({
          userId: user.id,
          email: user.email,
          role: user.role,
        }),
        MFA_PENDING_TTL
      );

      return {
        mfaRequired: true,
        sessionId: pendingSessionId,
        message: 'MFA verification required',
      };
    }

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    const tokens = generateTokenPair(tokenPayload);

    // Store refresh token in Redis
    await redis.set(`${REFRESH_TOKEN_PREFIX}${user.id}`, tokens.refreshToken, REFRESH_TOKEN_TTL);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profile: user.profile,
      },
      tokens,
    };
  }

  /**
   * Complete login with MFA verification
   * @param sessionId - Pending session ID from initial login
   * @param mfaToken - 6-digit TOTP token
   * @returns User data and tokens
   */
  async verifyMFAAndLogin(sessionId: string, mfaToken: string) {
    // Get pending session from Redis
    const pendingSession = await redis.get<string>(`${MFA_PENDING_PREFIX}${sessionId}`);

    if (!pendingSession) {
      throw new Error('Invalid or expired MFA session');
    }

    const sessionData = JSON.parse(pendingSession);

    // Verify MFA token
    const isValid = await mfaService.verifyMFAToken(sessionData.userId, mfaToken);

    if (!isValid) {
      throw new Error('Invalid MFA token');
    }

    // Delete pending session
    await redis.delete(`${MFA_PENDING_PREFIX}${sessionId}`);

    // Get full user data
    const user = await prisma.user.findUnique({
      where: { id: sessionData.userId },
      include: {
        profile: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    const tokens = generateTokenPair(tokenPayload);

    // Store refresh token in Redis
    await redis.set(`${REFRESH_TOKEN_PREFIX}${user.id}`, tokens.refreshToken, REFRESH_TOKEN_TTL);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profile: user.profile,
      },
      tokens,
    };
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken - Refresh token
   * @returns New token pair
   */
  async refreshToken(refreshToken: string) {
    // Verify refresh token
    let payload: TokenPayload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }

    // Check if refresh token exists in Redis
    const storedToken = await redis.get<string>(`${REFRESH_TOKEN_PREFIX}${payload.userId}`);

    if (!storedToken || storedToken !== refreshToken) {
      throw new Error('Invalid refresh token');
    }

    // Verify user still exists
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Generate new token pair
    const newTokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    const tokens = generateTokenPair(newTokenPayload);

    // Update refresh token in Redis
    await redis.set(`${REFRESH_TOKEN_PREFIX}${user.id}`, tokens.refreshToken, REFRESH_TOKEN_TTL);

    return tokens;
  }

  /**
   * Logout user by invalidating refresh token
   * @param userId - User ID
   */
  async logout(userId: string) {
    // Remove refresh token from Redis
    await redis.delete(`${REFRESH_TOKEN_PREFIX}${userId}`);
  }
}
