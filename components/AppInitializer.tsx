import { useAppStore } from '@/store/useAppStore';
import { DEMO_IDEAS } from '@/utils/demoData';
import { StorageService } from '@/utils/storage';
import React, { useEffect } from 'react';

export const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { loadData } = useAppStore();

    useEffect(() => {
        const initializeApp = async () => {
            try {
                // Load existing data first
                await loadData();

                // Check if we have any ideas, if not, load demo data
                const existingIdeas = await StorageService.getIdeas();
                if (existingIdeas.length === 0) {
                    console.log('Loading demo data...');
                    // Load demo ideas one by one
                    for (const idea of DEMO_IDEAS) {
                        await StorageService.saveIdea(idea);
                    }
                    // Reload data to include demo ideas
                    await loadData();
                    console.log('Demo data loaded successfully!');
                } else {
                    console.log(`Found ${existingIdeas.length} existing ideas`);
                }
            } catch (error) {
                console.error('Error initializing app:', error);
            }
        };

        initializeApp();
    }, []);

    return <>{children}</>;
};
