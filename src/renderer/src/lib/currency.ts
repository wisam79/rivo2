import { getCurrentLanguage } from '../i18n';
import { useSettingsStore, CURRENCIES } from '../store/settings-store';

/**
 * Format a price in cents to a localized currency string
 * Supports both Arabic and English formatting
 */
export const formatMoney = (cents: number): string => {
  const { currency } = useSettingsStore.getState();
  const config = CURRENCIES[currency];

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(cents / 100);
};

/**
 * Format a number with localized separators
 */
export const formatNumber = (value: number): string => {
  const language = getCurrentLanguage();

  if (language === 'ar') {
    return new Intl.NumberFormat('ar-SA').format(value);
  }

  return new Intl.NumberFormat('en-US').format(value);
};

/**
 * Parse a localized number string back to a number
 */
export const parseLocalizedNumber = (value: string): number => {
  const language = getCurrentLanguage();

  if (language === 'ar') {
    // Convert Arabic numerals to Western numerals for parsing
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    let westernValue = value;

    for (let i = 0; i < 10; i++) {
      westernValue = westernValue.replace(new RegExp(arabicNumerals[i], 'g'), String(i));
    }

    // Remove Arabic thousand separators and replace decimal comma with dot
    westernValue = westernValue.replace(/٬/g, '').replace(/٬/g, '');

    return parseFloat(westernValue) || 0;
  }

  return parseFloat(value) || 0;
};

/**
 * Format a date in a localized format
 */
export const formatDate = (date: Date | string): string => {
  const language = getCurrentLanguage();
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (language === 'ar') {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    }).format(dateObj);
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }).format(dateObj);
};

/**
 * Format a date and time in a localized format
 */
export const formatDateTime = (date: Date | string): string => {
  const language = getCurrentLanguage();
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (language === 'ar') {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj);
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObj);
};

/**
 * Format time only in a localized format
 */
export const formatTime = (date: Date | string): string => {
  const language = getCurrentLanguage();
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (language === 'ar') {
    return new Intl.DateTimeFormat('ar-SA', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj);
  }

  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObj);
};

/**
 * Format a relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date: Date | string): string => {
  const language = getCurrentLanguage();
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);

  const rtf = new Intl.RelativeTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
    numeric: 'auto'
  });

  if (diffInSeconds < 60) {
    return rtf.format(-diffInSeconds, 'second');
  } else if (diffInSeconds < 3600) {
    return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
  } else if (diffInSeconds < 86400) {
    return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
  } else if (diffInSeconds < 604800) {
    return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
  } else if (diffInSeconds < 2592000) {
    return rtf.format(-Math.floor(diffInSeconds / 604800), 'week');
  } else {
    return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
  }
};