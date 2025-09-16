export interface Idea {
    id: string;
    name: string;
    tagline: string;
    description: string;
    aiRating: number;
    votes: number;
    createdAt: Date;
    createdBy?: string;
}

export interface Vote {
    ideaId: string;
    userId: string;
    timestamp: Date;
}

export interface AppState {
    ideas: Idea[];
    votes: Vote[];
    darkMode: boolean;
}

export interface SortOption {
    label: string;
    value: 'rating' | 'votes' | 'newest' | 'oldest';
}

export const SORT_OPTIONS: SortOption[] = [
    { label: 'By AI Rating', value: 'rating' },
    { label: 'By Votes', value: 'votes' },
    { label: 'Newest First', value: 'newest' },
    { label: 'Oldest First', value: 'oldest' },
];

export const AI_RATING_COMMENTS = [
    "This idea has massive potential! 🚀",
    "Interesting concept with good market fit! 💡",
    "Solid idea, needs some refinement 📈",
    "Creative approach to a real problem! ✨",
    "Strong foundation, execution is key 🎯",
    "Innovative solution with scalability potential 🌟",
    "Good market opportunity identified 📊",
    "Unique angle on an existing problem 🔥",
    "Promising concept with growth potential 📱",
    "Well-thought-out idea with clear value prop 💎"
];

export const AI_RATING_FEEDBACK = [
    "Market size looks promising!",
    "Competitive advantage is clear",
    "User experience could be improved",
    "Revenue model needs refinement",
    "Technology stack is solid",
    "Team expertise aligns well",
    "Scalability concerns identified",
    "Customer acquisition strategy unclear",
    "Strong product-market fit potential",
    "Funding requirements seem reasonable"
];

