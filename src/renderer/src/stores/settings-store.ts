import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';
export type Currency = 'SAR' | 'USD' | 'EUR' | 'AED';

interface SettingsState {
    theme: Theme;
    currency: Currency;
    setTheme: (theme: Theme) => void;
    setCurrency: (currency: Currency) => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            theme: 'system',
            currency: 'SAR',
            setTheme: (theme) => {
                set({ theme });
                applyTheme(theme);
            },
            setCurrency: (currency) => set({ currency }),
        }),
        {
            name: 'rivo-settings',
            onRehydrateStorage: () => (state) => {
                if (state) {
                    applyTheme(state.theme);
                }
            },
        }
    )
);

// Helper to apply the dark mode class
const applyTheme = (theme: Theme) => {
    const root = window.document.documentElement;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    root.classList.remove('light', 'dark');

    if (theme === 'dark' || (theme === 'system' && systemPrefersDark)) {
        root.classList.add('dark');
    } else {
        root.classList.add('light');
    }
};

// Listen for system theme changes if set to 'system'
if (typeof window !== 'undefined') {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        const { theme } = useSettingsStore.getState();
        if (theme === 'system') {
            applyTheme('system');
        }
    });
}
