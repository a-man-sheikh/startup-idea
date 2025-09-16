import { AI_RATING_COMMENTS, AI_RATING_FEEDBACK } from '@/types';

export interface AIRatingResult {
    score: number;
    comment: string;
    feedback: string;
    category: string;
}

export const AIRatingService = {
    generateRating(ideaName: string, tagline: string, description: string): AIRatingResult {
        // Create a simple but realistic AI rating algorithm
        const text = `${ideaName} ${tagline} ${description}`.toLowerCase();

        // Base score calculation based on various factors
        let score = 50; // Start with average score

        // Boost factors
        if (text.includes('ai') || text.includes('artificial intelligence')) score += 15;
        if (text.includes('blockchain') || text.includes('crypto')) score += 12;
        if (text.includes('sustainability') || text.includes('green')) score += 10;
        if (text.includes('health') || text.includes('medical')) score += 8;
        if (text.includes('education') || text.includes('learning')) score += 7;
        if (text.includes('social') || text.includes('community')) score += 6;
        if (text.includes('fintech') || text.includes('finance')) score += 9;
        if (text.includes('saas') || text.includes('software')) score += 8;

        // Length and detail factors
        if (description.length > 200) score += 5;
        if (description.length > 400) score += 3;

        // Innovation keywords
        if (text.includes('innovative') || text.includes('revolutionary')) score += 7;
        if (text.includes('disrupt') || text.includes('transform')) score += 6;
        if (text.includes('platform') || text.includes('ecosystem')) score += 4;

        // Market factors
        if (text.includes('b2b') || text.includes('enterprise')) score += 5;
        if (text.includes('mobile') || text.includes('app')) score += 3;
        if (text.includes('global') || text.includes('worldwide')) score += 4;

        // Random variance for realism
        const randomVariance = Math.floor(Math.random() * 21) - 10; // -10 to +10
        score += randomVariance;

        // Ensure score is within bounds
        score = Math.max(0, Math.min(100, score));

        // Select comment and feedback based on score range
        let comment: string;
        let feedback: string;
        let category: string;

        if (score >= 90) {
            comment = AI_RATING_COMMENTS[0]; // "This idea has massive potential! 🚀"
            feedback = AI_RATING_FEEDBACK[0]; // "Market size looks promising!"
            category = "Exceptional";
        } else if (score >= 80) {
            comment = AI_RATING_COMMENTS[1]; // "Interesting concept with good market fit! 💡"
            feedback = AI_RATING_FEEDBACK[1]; // "Competitive advantage is clear"
            category = "Excellent";
        } else if (score >= 70) {
            comment = AI_RATING_COMMENTS[2]; // "Solid idea, needs some refinement 📈"
            feedback = AI_RATING_FEEDBACK[2]; // "User experience could be improved"
            category = "Good";
        } else if (score >= 60) {
            comment = AI_RATING_COMMENTS[3]; // "Creative approach to a real problem! ✨"
            feedback = AI_RATING_FEEDBACK[3]; // "Revenue model needs refinement"
            category = "Promising";
        } else if (score >= 50) {
            comment = AI_RATING_COMMENTS[4]; // "Strong foundation, execution is key 🎯"
            feedback = AI_RATING_FEEDBACK[4]; // "Technology stack is solid"
            category = "Average";
        } else {
            // For lower scores, use random selection from remaining comments
            const randomIndex = Math.floor(Math.random() * 5) + 5;
            comment = AI_RATING_COMMENTS[randomIndex];
            feedback = AI_RATING_FEEDBACK[randomIndex];
            category = "Needs Work";
        }

        return {
            score,
            comment,
            feedback,
            category
        };
    },

    getScoreColor(score: number): string {
        if (score >= 80) return '#4CAF50'; // Green
        if (score >= 60) return '#FF9800'; // Orange
        return '#F44336'; // Red
    },

    getScoreEmoji(score: number): string {
        if (score >= 90) return '🥇';
        if (score >= 80) return '🥈';
        if (score >= 70) return '🥉';
        if (score >= 60) return '👍';
        return '💡';
    }
};

