import { Idea, SortOption, Vote } from '@/types';
import { StorageService } from '@/utils/storage';
import { create } from 'zustand';

interface AppStore {
    // State
    ideas: Idea[];
    votes: Vote[];
    darkMode: boolean;
    loading: boolean;
    sortBy: SortOption['value'];

    // Actions
    loadData: () => Promise<void>;
    addIdea: (idea: Idea) => Promise<void>;
    voteForIdea: (ideaId: string, userId: string) => Promise<void>;
    toggleDarkMode: () => Promise<void>;
    setSortBy: (sort: SortOption['value']) => void;
    getSortedIdeas: () => Idea[];
    getTopIdeas: (limit?: number) => Idea[];
    hasUserVoted: (ideaId: string, userId: string) => boolean;
    clearAllData: () => Promise<void>;
}

export const useAppStore = create<AppStore>((set, get) => ({
    // Initial state
    ideas: [],
    votes: [],
    darkMode: false,
    loading: false,
    sortBy: 'newest',

    // Load data from storage
    loadData: async () => {
        set({ loading: true });
        try {
            const [ideas, votes, darkMode] = await Promise.all([
                StorageService.getIdeas(),
                StorageService.getVotes(),
                StorageService.getDarkMode()
            ]);

            set({
                ideas,
                votes,
                darkMode,
                loading: false
            });
        } catch (error) {
            console.error('Error loading data:', error);
            set({ loading: false });
        }
    },

    // Add new idea
    addIdea: async (idea: Idea) => {
        try {
            await StorageService.saveIdea(idea);
            const currentIdeas = get().ideas;
            set({ ideas: [...currentIdeas, idea] });
        } catch (error) {
            console.error('Error adding idea:', error);
            throw error;
        }
    },

    // Vote or unvote for an idea
    voteForIdea: async (ideaId: string, userId: string) => {
        const { votes, ideas } = get();

        // Check if user already voted
        const existingVoteIndex = votes.findIndex(vote =>
            vote.ideaId === ideaId && vote.userId === userId
        );

        const ideaIndex = ideas.findIndex(idea => idea.id === ideaId);
        if (ideaIndex === -1) {
            throw new Error('Idea not found');
        }

        const updatedIdeas = [...ideas];
        let updatedVotes = [...votes];

        try {
            if (existingVoteIndex !== -1) {
                // User has already voted, so unvote
                updatedIdeas[ideaIndex] = {
                    ...updatedIdeas[ideaIndex],
                    votes: Math.max(0, updatedIdeas[ideaIndex].votes - 1)
                };

                // Remove the vote
                updatedVotes.splice(existingVoteIndex, 1);

                // Save changes
                await Promise.all([
                    StorageService.saveVote({
                        ideaId,
                        userId,
                        timestamp: new Date(),
                        action: 'remove'
                    } as any), // We'll handle this in storage
                    StorageService.updateIdeaVotes(ideaId, updatedIdeas[ideaIndex].votes)
                ]);
            } else {
                // User hasn't voted, so vote
                const newVote: Vote = {
                    ideaId,
                    userId,
                    timestamp: new Date()
                };

                updatedIdeas[ideaIndex] = {
                    ...updatedIdeas[ideaIndex],
                    votes: updatedIdeas[ideaIndex].votes + 1
                };

                updatedVotes.push(newVote);

                // Save vote and update idea votes
                await Promise.all([
                    StorageService.saveVote(newVote),
                    StorageService.updateIdeaVotes(ideaId, updatedIdeas[ideaIndex].votes)
                ]);
            }

            set({
                votes: updatedVotes,
                ideas: updatedIdeas
            });
        } catch (error) {
            console.error('Error voting for idea:', error);
            throw error;
        }
    },

    // Toggle dark mode
    toggleDarkMode: async () => {
        const { darkMode } = get();
        const newDarkMode = !darkMode;

        try {
            await StorageService.saveDarkMode(newDarkMode);
            set({ darkMode: newDarkMode });
        } catch (error) {
            console.error('Error toggling dark mode:', error);
        }
    },

    // Set sort option
    setSortBy: (sortBy: SortOption['value']) => {
        set({ sortBy });
    },

    // Get sorted ideas
    getSortedIdeas: () => {
        const { ideas, sortBy } = get();
        const sortedIdeas = [...ideas];

        switch (sortBy) {
            case 'rating':
                return sortedIdeas.sort((a, b) => b.aiRating - a.aiRating);
            case 'votes':
                return sortedIdeas.sort((a, b) => b.votes - a.votes);
            case 'newest':
                return sortedIdeas.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
            case 'oldest':
                return sortedIdeas.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
            default:
                return sortedIdeas;
        }
    },

    // Get top ideas for leaderboard
    getTopIdeas: (limit = 5) => {
        const { ideas } = get();
        return [...ideas]
            .sort((a, b) => b.votes - a.votes || b.aiRating - a.aiRating)
            .slice(0, limit);
    },

    // Check if user has voted for an idea
    hasUserVoted: (ideaId: string, userId: string) => {
        const { votes } = get();
        return votes.some(vote =>
            vote.ideaId === ideaId && vote.userId === userId
        );
    },

    // Clear all data
    clearAllData: async () => {
        try {
            await StorageService.clearAllData();
            set({ ideas: [], votes: [], darkMode: false });
        } catch (error) {
            console.error('Error clearing data:', error);
            throw error;
        }
    }
}));
