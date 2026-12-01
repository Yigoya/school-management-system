import fs from 'fs';
import path from 'path';
import { logger } from './logger';

// Define supported languages
export enum Language {
  ENGLISH = 'ENGLISH',
  AMHARIC = 'AMHARIC',
  AFAN_OROMO = 'AFAN_OROMO',
}

// Define translations directory path
const translationsDir = path.join(process.cwd(), 'src', 'locales');

// Ensure translations directory exists
if (!fs.existsSync(translationsDir)) {
  fs.mkdirSync(translationsDir, { recursive: true });

  // Create default translation files if they don't exist
  const defaultEnglish = {
    welcome: 'Welcome to the School Management System',
    login: {
      title: 'Login',
      email: 'Email',
      password: 'Password',
      submit: 'Sign In',
      forgot_password: 'Forgot Password?',
    },
    navigation: {
      home: 'Home',
      courses: 'Courses',
      assignments: 'Assignments',
      grades: 'Grades',
      profile: 'Profile',
      logout: 'Logout',
    },
    errors: {
      unauthorized: 'Unauthorized access',
      not_found: 'Resource not found',
      server_error: 'Server error',
      validation_error: 'Validation error',
    },
  };

  const defaultAmharic = {
    welcome: 'ወደ ትምህርት ቤት አስተዳደር ሲስተም እንኳን ደህና መጡ',
    login: {
      title: 'ግባ',
      email: 'ኢሜይል',
      password: 'የይለፍ ቃል',
      submit: 'ግባ',
      forgot_password: 'የይለፍ ቃል ረሳኹ?',
    },
    navigation: {
      home: 'መነሻ',
      courses: 'ኮርሶች',
      assignments: 'ስራዎች',
      grades: 'ውጤቶች',
      profile: 'መገለጫ',
      logout: 'ውጣ',
    },
    errors: {
      unauthorized: 'ያልተፈቀደ መዳረሻ',
      not_found: 'ምንጭ አልተገኘም',
      server_error: 'የሰርቨር ስህተት',
      validation_error: 'የማረጋገጫ ስህተት',
    },
  };

  const defaultAfanOromo = {
    welcome: 'Sirnaa Bulchiinsaa Mana Barnootaatti Baga Nagaan Dhuftan',
    login: {
      title: 'Seeni',
      email: 'Imeelii',
      password: 'Jecha Icciitii',
      submit: 'Seeni',
      forgot_password: 'Jecha Icciitii Dagatte?',
    },
    navigation: {
      home: 'Mana',
      courses: 'Koorsiiwwan',
      assignments: 'Hojiileen',
      grades: 'Qabxiiwwan',
      profile: 'Profaayilii',
      logout: 'Ba\'i',
    },
    errors: {
      unauthorized: 'Seera malee argachuu',
      not_found: 'Maddi hin argamne',
      server_error: 'Dogoggora sarvarii',
      validation_error: 'Dogoggora mirkaneessuu',
    },
  };

  // Write default translations to files
  fs.writeFileSync(
    path.join(translationsDir, 'en.json'),
    JSON.stringify(defaultEnglish, null, 2)
  );
  fs.writeFileSync(
    path.join(translationsDir, 'am.json'),
    JSON.stringify(defaultAmharic, null, 2)
  );
  fs.writeFileSync(
    path.join(translationsDir, 'om.json'),
    JSON.stringify(defaultAfanOromo, null, 2)
  );
}

// Load translations
const translations: Record<string, any> = {};

try {
  // Load English translations
  const enTranslations = JSON.parse(
    fs.readFileSync(path.join(translationsDir, 'en.json'), 'utf-8')
  );
  translations[Language.ENGLISH] = enTranslations;

  // Load Amharic translations
  const amTranslations = JSON.parse(
    fs.readFileSync(path.join(translationsDir, 'am.json'), 'utf-8')
  );
  translations[Language.AMHARIC] = amTranslations;

  // Load Afan Oromo translations
  const omTranslations = JSON.parse(
    fs.readFileSync(path.join(translationsDir, 'om.json'), 'utf-8')
  );
  translations[Language.AFAN_OROMO] = omTranslations;
} catch (error) {
  logger.error(`Failed to load translations: ${(error as Error).message}`);
}

/**
 * Get translation for a key in the specified language
 * @param key - Translation key (dot notation supported)
 * @param language - Language to get translation for
 * @param fallback - Fallback text if translation not found
 * @returns Translated text
 */
export const translate = (
  key: string,
  language: Language = Language.ENGLISH,
  fallback?: string
): string => {
  try {
    // Default to English if the specified language is not available
    const langTranslations = translations[language] || translations[Language.ENGLISH];

    // Handle dot notation for nested keys (e.g., 'login.title')
    const keyParts = key.split('.');
    let result: any = langTranslations;

    for (const part of keyParts) {
      if (result && typeof result === 'object' && part in result) {
        result = result[part];
      } else {
        return fallback || key;
      }
    }

    return typeof result === 'string' ? result : fallback || key;
  } catch (error) {
    logger.error(`Translation error for key ${key}: ${(error as Error).message}`);
    return fallback || key;
  }
};