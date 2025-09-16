import { Idea } from '@/types';

export const DEMO_IDEAS: Idea[] = [
    {
        id: 'demo_1',
        name: 'EcoTrack',
        tagline: 'Sustainable living made simple',
        description: 'EcoTrack is a mobile app that helps users track and reduce their carbon footprint through gamification. Users can scan product barcodes to see environmental impact, set sustainability goals, and compete with friends to live more eco-friendly lives. The app includes features like carbon footprint calculators, eco-friendly product recommendations, and local sustainability challenges.',
        aiRating: 87,
        votes: 23,
        createdAt: new Date('2024-01-15'),
    },
    {
        id: 'demo_2',
        name: 'MediConnect',
        tagline: 'AI-powered healthcare assistant',
        description: 'MediConnect is an AI-powered platform that connects patients with healthcare providers and provides preliminary health assessments. The app uses machine learning to analyze symptoms, suggest potential conditions, and recommend appropriate healthcare professionals. It includes telemedicine features, appointment scheduling, and health record management.',
        aiRating: 92,
        votes: 31,
        createdAt: new Date('2024-01-10'),
    },
    {
        id: 'demo_3',
        name: 'SkillSwap',
        tagline: 'Learn skills by teaching others',
        description: 'SkillSwap is a peer-to-peer learning platform where users can teach skills they know in exchange for learning new ones. Whether you want to learn Spanish, coding, cooking, or guitar, you can find someone who teaches that skill and is willing to learn something you can offer. The platform includes video calls, progress tracking, and a rating system.',
        aiRating: 78,
        votes: 15,
        createdAt: new Date('2024-01-12'),
    },
    {
        id: 'demo_4',
        name: 'LocalEats',
        tagline: 'Discover hidden food gems in your city',
        description: 'LocalEats helps food lovers discover amazing local restaurants, food trucks, and hidden gems in their city. Unlike mainstream food apps, LocalEats focuses on authentic, locally-owned establishments with unique stories. Users can share reviews, photos, and recommendations, while restaurant owners can showcase their specialties and build community connections.',
        aiRating: 73,
        votes: 19,
        createdAt: new Date('2024-01-08'),
    },
    {
        id: 'demo_5',
        name: 'FitTogether',
        tagline: 'Workout buddies for every fitness level',
        description: 'FitTogether connects people with similar fitness goals and schedules for workout partnerships. Whether you want a running buddy, gym partner, or yoga companion, the app matches you with compatible fitness enthusiasts in your area. Features include workout scheduling, progress sharing, and motivation tracking to help users stay consistent with their fitness journey.',
        aiRating: 81,
        votes: 27,
        createdAt: new Date('2024-01-05'),
    },
    {
        id: 'demo_6',
        name: 'PetCare Pro',
        tagline: 'Complete pet health management',
        description: 'PetCare Pro is a comprehensive pet health management app that tracks vaccinations, vet appointments, medication schedules, and daily health metrics. Pet owners can set reminders, store vet records, track weight and activity, and even connect with local veterinarians for telemedicine consultations. The app supports multiple pets and provides health insights based on breed and age.',
        aiRating: 85,
        votes: 22,
        createdAt: new Date('2024-01-03'),
    },
];

// Function to load demo data (for testing purposes)
export const loadDemoData = async (storageService: any) => {
    try {
        // Check if demo data is already loaded
        const existingIdeas = await storageService.getIdeas();
        if (existingIdeas.length > 0) {
            return; // Demo data already exists
        }

        // Load demo ideas
        for (const idea of DEMO_IDEAS) {
            await storageService.saveIdea(idea);
        }

        console.log('Demo data loaded successfully!');
    } catch (error) {
        console.error('Error loading demo data:', error);
    }
};

