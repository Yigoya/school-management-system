import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env';
import { prisma } from '../config/database';
import { logger } from './logger';

interface TokenPayload {
  id: string;
  userId: string;
  email: string;
  role: string;
  username?: string;
}

interface TokenResponse {
  token: string;
  refreshToken: string;
  expiresIn: string;
}

/**
 * Generates access and refresh tokens for a user
 * @param payload - User data for token generation
 * @returns Object containing tokens and expiry
 */
export const generateTokens = async (payload: TokenPayload): Promise<TokenResponse> => {
  try {
    // Ensure id and userId are consistent
    const tokenPayload = {
      ...payload,
      id: payload.userId,
    };

    // Generate access token
    const token = jwt.sign(
      tokenPayload, 
      env.JWT_SECRET as jwt.Secret, 
      { expiresIn: env.JWT_EXPIRY }
    );

    // Generate refresh token
    const refreshToken = jwt.sign(
      { ...tokenPayload, tokenId: uuidv4() }, 
      env.JWT_REFRESH_SECRET as jwt.Secret, 
      { expiresIn: env.JWT_REFRESH_EXPIRY }
    );

    // Calculate expiry for database storage
    const refreshExpiry = jwt.decode(refreshToken) as { exp: number };
    const expiryDate = new Date(refreshExpiry.exp * 1000);

    // Store refresh token in database
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        expiresAt: expiryDate,
        userId: payload.userId,
      },
    });

    return {
      token,
      refreshToken,
      expiresIn: env.JWT_EXPIRY,
    };
  } catch (error) {
    logger.error(`Token generation error: ${(error as Error).message}`);
    throw new Error('Failed to generate authentication tokens');
  }
};

/**
 * Verifies the validity of an access token
 * @param token - JWT access token
 * @returns Decoded token payload or null if invalid
 */
export const verifyToken = (token: string): TokenPayload | null => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET as jwt.Secret) as TokenPayload;
    // Ensure id is set to userId for backward compatibility
    if (!decoded.id && decoded.userId) {
      decoded.id = decoded.userId;
    }
    return decoded;
  } catch (error) {
    logger.error(`Token verification error: ${(error as Error).message}`);
    return null;
  }
};

/**
 * Refreshes an access token using a refresh token
 * @param refreshToken - JWT refresh token
 * @returns New access token or null if refresh token is invalid
 */
export const refreshAccessToken = async (refreshToken: string): Promise<TokenResponse | null> => {
  try {
    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken, 
      env.JWT_REFRESH_SECRET as jwt.Secret
    ) as TokenPayload & { tokenId: string };
    
    // Check if refresh token exists and is valid in database
    const storedToken = await prisma.refreshToken.findFirst({
      where: {
        token: refreshToken,
        isRevoked: false,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!storedToken) {
      throw new Error('Invalid refresh token');
    }

    // Generate new tokens
    const payload: TokenPayload = {
      id: decoded.userId,
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      username: decoded.username
    };

    // Revoke the used refresh token
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    // Generate new tokens
    return await generateTokens(payload);
  } catch (error) {
    logger.error(`Token refresh error: ${(error as Error).message}`);
    return null;
  }
};

/**
 * Revokes all refresh tokens for a user
 * @param userId - User ID
 */
export const revokeAllTokens = async (userId: string): Promise<void> => {
  try {
    await prisma.refreshToken.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
  } catch (error) {
    logger.error(`Token revocation error: ${(error as Error).message}`);
    throw new Error('Failed to revoke tokens');
  }
}; 