import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import arTranslations from './translations/ar.json';
import enTranslations from './translations/en.json';

export type Language = 'ar' | 'en';

export type TranslationKeys = typeof arTranslations;

const translations: Record<Language, TranslationKeys> = {
  ar: arTranslations,
  en: enTranslations
};

interface I18nState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isRTL: boolean;
}

// Helper function to get nested value from object
const getNestedValue = (obj: Record<string, unknown>, path: string): string | undefined => {
  const keys = path.split('.');
  let current: unknown = obj;
  
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  
  return typeof current === 'string' ? current : undefined;
};

// Helper function to replace parameters in translation string
const replaceParams = (text: string, params?: Record<string, string | number>): string => {
  if (!params) return text;
  
  let result = text;
  for (const [key, value] of Object.entries(params)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
  }
  return result;
};

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      language: 'ar',
      isRTL: true,
      
      setLanguage: (lang: Language) => {
        set({ 
          language: lang, 
          isRTL: lang === 'ar' 
        });
        
        // Update document direction
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
      },
      
      t: (key: string, params?: Record<string, string | number>): string => {
        const { language } = get();
        const translation = translations[language];
        
        const value = getNestedValue(translation as unknown as Record<string, unknown>, key);
        
        if (value === undefined) {
          console.warn(`Translation key not found: ${key}`);
          return key;
        }
        
        return replaceParams(value, params);
      }
    }),
    {
      name: 'rivo-language',
      partialize: (state) => ({ language: state.language }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Apply RTL on app load
          document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
          document.documentElement.lang = state.language;
          state.isRTL = state.language === 'ar';
        }
      }
    }
  )
);

// Export translation function for use outside React components
export const t = (key: string, params?: Record<string, string | number>): string => {
  const state = useI18n.getState();
  return state.t(key, params);
};

// Export language getter
export const getCurrentLanguage = (): Language => {
  return useI18n.getState().language;
};

// Export RTL checker
export const isRTL = (): boolean => {
  return useI18n.getState().language === 'ar';
};