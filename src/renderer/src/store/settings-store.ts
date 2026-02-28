import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppTheme = 'light' | 'dark' | 'system';
export type AppCurrency = 'USD' | 'EUR' | 'SAR' | 'AED' | 'BHD' | 'KWD' | 'OMR' | 'QAR' | 'EGP' | 'JOD';

export interface CurrencyConfig {
    code: AppCurrency;
    symbol: string;
    name: string;
    locale: string;
}

export const CURRENCIES: Record<AppCurrency, CurrencyConfig> = {
    USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
    EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'en-US' },
    SAR: { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal', locale: 'ar-SA' },
    AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', locale: 'ar-AE' },
    BHD: { code: 'BHD', symbol: '.د.ب', name: 'Bahraini Dinar', locale: 'ar-BH' },
    KWD: { code: 'KWD', symbol: 'د.ك', name: 'Kuwaiti Dinar', locale: 'ar-KW' },
    OMR: { code: 'OMR', symbol: 'ر.ع.', name: 'Omani Rial', locale: 'ar-OM' },
    QAR: { code: 'QAR', symbol: 'ر.ق', name: 'Qatari Riyal', locale: 'ar-QA' },
    EGP: { code: 'EGP', symbol: 'ج.م', name: 'Egyptian Pound', locale: 'ar-EG' },
    JOD: { code: 'JOD', symbol: 'د.ا', name: 'Jordanian Dinar', locale: 'ar-JO' },
};

interface SettingsState {
    theme: AppTheme;
    currency: AppCurrency;
    setTheme: (theme: AppTheme) => void;
    setCurrency: (currency: AppCurrency) => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            theme: 'system',
            currency: 'USD',
            setTheme: (theme) => set({ theme }),
            setCurrency: (currency) => set({ currency }),
        }),
        {
            name: 'rivo-settings',
        }
    )
);
