import { Idea, Vote } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const IDEAS_KEY = 'startup_ideas';
const VOTES_KEY = 'user_votes';
const DARK_MODE_KEY = 'dark_mode';

export const StorageService = {
    // Ideas management
    async saveIdea(idea: Idea): Promise<void> {
        try {
            const existingIdeas = await this.getIdeas();
            const updatedIdeas = [...existingIdeas, idea];
            await AsyncStorage.setItem(IDEAS_KEY, JSON.stringify(updatedIdeas));
        } catch (error) {
            console.error('Error saving idea:', error);
            throw error;
        }
    },

    async getIdeas(): Promise<Idea[]> {
        try {
            const ideasJson = await AsyncStorage.getItem(IDEAS_KEY);
            if (!ideasJson) return [];

            const ideas = JSON.parse(ideasJson);
            // Convert date strings back to Date objects
            return ideas.map((idea: any) => ({
                ...idea,
                createdAt: new Date(idea.createdAt)
            }));
        } catch (error) {
            console.error('Error getting ideas:', error);
            return [];
        }
    },

    async updateIdeaVotes(ideaId: string, newVoteCount: number): Promise<void> {
        try {
            const ideas = await this.getIdeas();
            const updatedIdeas = ideas.map(idea =>
                idea.id === ideaId ? { ...idea, votes: newVoteCount } : idea
            );
            await AsyncStorage.setItem(IDEAS_KEY, JSON.stringify(updatedIdeas));
        } catch (error) {
            console.error('Error updating idea votes:', error);
            throw error;
        }
    },

    // Votes management
    async saveVote(vote: Vote | { ideaId: string; userId: string; action: string }): Promise<void> {
        try {
            const existingVotes = await this.getVotes();

            if ('action' in vote && vote.action === 'remove') {
                // Remove vote
                const updatedVotes = existingVotes.filter(v =>
                    !(v.ideaId === vote.ideaId && v.userId === vote.userId)
                );
                await AsyncStorage.setItem(VOTES_KEY, JSON.stringify(updatedVotes));
            } else {
                // Add vote
                const updatedVotes = [...existingVotes, vote as Vote];
                await AsyncStorage.setItem(VOTES_KEY, JSON.stringify(updatedVotes));
            }
        } catch (error) {
            console.error('Error saving vote:', error);
            throw error;
        }
    },

    async getVotes(): Promise<Vote[]> {
        try {
            const votesJson = await AsyncStorage.getItem(VOTES_KEY);
            if (!votesJson) return [];

            const votes = JSON.parse(votesJson);
            // Convert date strings back to Date objects
            return votes.map((vote: any) => ({
                ...vote,
                timestamp: new Date(vote.timestamp)
            }));
        } catch (error) {
            console.error('Error getting votes:', error);
            return [];
        }
    },

    async hasUserVotedForIdea(userId: string, ideaId: string): Promise<boolean> {
        try {
            const votes = await this.getVotes();
            return votes.some(vote => vote.userId === userId && vote.ideaId === ideaId);
        } catch (error) {
            console.error('Error checking user vote:', error);
            return false;
        }
    },

    // Theme management
    async saveDarkMode(isDark: boolean): Promise<void> {
        try {
            await AsyncStorage.setItem(DARK_MODE_KEY, JSON.stringify(isDark));
        } catch (error) {
            console.error('Error saving dark mode preference:', error);
            throw error;
        }
    },

    async getDarkMode(): Promise<boolean> {
        try {
            const darkModeJson = await AsyncStorage.getItem(DARK_MODE_KEY);
            if (!darkModeJson) return false;
            return JSON.parse(darkModeJson);
        } catch (error) {
            console.error('Error getting dark mode preference:', error);
            return false;
        }
    },

    // Utility functions
    async clearAllData(): Promise<void> {
        try {
            await AsyncStorage.multiRemove([IDEAS_KEY, VOTES_KEY, DARK_MODE_KEY]);
        } catch (error) {
            console.error('Error clearing all data:', error);
            throw error;
        }
    },

    async getStorageStats(): Promise<{ ideasCount: number; votesCount: number }> {
        try {
            const ideas = await this.getIdeas();
            const votes = await this.getVotes();
            return {
                ideasCount: ideas.length,
                votesCount: votes.length
            };
        } catch (error) {
            console.error('Error getting storage stats:', error);
            return { ideasCount: 0, votesCount: 0 };
        }
    }
};
