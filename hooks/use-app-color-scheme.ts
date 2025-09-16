import { useAppStore } from '@/store/useAppStore';

export const useAppColorScheme = () => {
    const { darkMode } = useAppStore();
    return darkMode ? 'dark' : 'light';
};

