import crypto from 'crypto-js';
import { logger } from './logger';

/**
 * Encrypts sensitive data using AES-256 encryption
 * @param data - Data to encrypt
 * @returns Encrypted string
 */
export const encrypt = (data: string): string => {
  try {
    if (!process.env.ENCRYPTION_KEY) {
      throw new Error('ENCRYPTION_KEY is not defined in environment variables');
    }
    
    const encryptedData = crypto.AES.encrypt(
      data,
      process.env.ENCRYPTION_KEY
    ).toString();
    
    return encryptedData;
  } catch (error) {
    logger.error(`Encryption error: ${(error as Error).message}`);
    throw new Error('Failed to encrypt data');
  }
};

/**
 * Decrypts sensitive data
 * @param encryptedData - Encrypted data string
 * @returns Decrypted string
 */
export const decrypt = (encryptedData: string): string => {
  try {
    if (!process.env.ENCRYPTION_KEY) {
      throw new Error('ENCRYPTION_KEY is not defined in environment variables');
    }
    
    const decryptedBytes = crypto.AES.decrypt(
      encryptedData,
      process.env.ENCRYPTION_KEY
    );
    
    const decryptedData = decryptedBytes.toString(crypto.enc.Utf8);
    
    if (!decryptedData) {
      throw new Error('Decryption resulted in empty data');
    }
    
    return decryptedData;
  } catch (error) {
    logger.error(`Decryption error: ${(error as Error).message}`);
    throw new Error('Failed to decrypt data');
  }
}; 