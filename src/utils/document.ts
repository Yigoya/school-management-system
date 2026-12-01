import fs from 'fs';
import path from 'path';
import { logger } from './logger';

// Base upload directory for documents
const UPLOAD_DIR = 'uploads/documents';

/**
 * Ensure that a directory exists, create it if it doesn't
 * @param directory Directory path to check/create
 */
export const ensureDirectoryExists = (directory: string): void => {
  if (!fs.existsSync(directory)) {
    try {
      fs.mkdirSync(directory, { recursive: true });
      logger.info(`Created directory: ${directory}`);
    } catch (error) {
      logger.error(`Failed to create directory ${directory}: ${(error as Error).message}`);
      throw new Error(`Failed to create directory: ${(error as Error).message}`);
    }
  }
};

/**
 * Save an uploaded file to the specified path
 * @param filePath Path where file should be saved
 * @param fileBuffer Buffer containing file data
 * @returns The full path to the saved file
 */
export const saveFile = async (filePath: string, fileBuffer: Buffer): Promise<string> => {
  try {
    // Ensure the directory exists
    const directory = path.dirname(filePath);
    ensureDirectoryExists(directory);
    
    // Write the file
    await fs.promises.writeFile(filePath, fileBuffer);
    
    logger.info(`File saved to ${filePath}`);
    return filePath;
  } catch (error) {
    logger.error(`Failed to save file to ${filePath}: ${(error as Error).message}`);
    throw new Error(`Failed to save file: ${(error as Error).message}`);
  }
};

/**
 * Read a file from the specified path
 * @param filePath Path to the file
 * @returns Buffer containing file data
 */
export const readFile = async (filePath: string): Promise<Buffer> => {
  try {
    const fileData = await fs.promises.readFile(filePath);
    logger.info(`File read from ${filePath}`);
    return fileData;
  } catch (error) {
    logger.error(`Failed to read file from ${filePath}: ${(error as Error).message}`);
    throw new Error(`Failed to read file: ${(error as Error).message}`);
  }
};

/**
 * Delete a file from the specified path
 * @param filePath Path to the file
 * @returns Whether the deletion was successful
 */
export const deleteFile = async (filePath: string): Promise<boolean> => {
  try {
    await fs.promises.unlink(filePath);
    logger.info(`File deleted from ${filePath}`);
    return true;
  } catch (error) {
    logger.error(`Failed to delete file from ${filePath}: ${(error as Error).message}`);
    return false;
  }
};

/**
 * Get the full path for storing a document file
 * @param studentId Student ID
 * @param documentId Document ID (UUID)
 * @param fileExtension File extension (e.g., .pdf)
 * @returns Full file path
 */
export const getDocumentPath = (studentId: string, documentId: string, fileExtension: string): string => {
  return path.join(UPLOAD_DIR, studentId, `${documentId}${fileExtension}`);
};

/**
 * Check if a file exists
 * @param filePath Path to the file
 * @returns Whether the file exists
 */
export const fileExists = async (filePath: string): Promise<boolean> => {
  try {
    await fs.promises.access(filePath, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
};

/**
 * Get the file size in bytes
 * @param filePath Path to the file
 * @returns File size in bytes
 */
export const getFileSize = async (filePath: string): Promise<number> => {
  try {
    const stats = await fs.promises.stat(filePath);
    return stats.size;
  } catch (error) {
    logger.error(`Failed to get file size for ${filePath}: ${(error as Error).message}`);
    throw new Error(`Failed to get file size: ${(error as Error).message}`);
  }
}; 