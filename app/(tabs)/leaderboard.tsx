import { Colors } from '@/constants/theme';
import { useAppColorScheme } from '@/hooks/use-app-color-scheme';
import { useAppStore } from '@/store/useAppStore';
import { AIRatingService } from '@/utils/aiRating';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function LeaderboardScreen() {
    const colorScheme = useAppColorScheme();
    const { loadData, getTopIdeas, darkMode, toggleDarkMode, addIdea } = useAppStore();

    useEffect(() => {
        loadData();
    }, []);

    // Refresh data when returning to this screen
    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const topIdeas = getTopIdeas(5);

    // Debug function to add demo data
    const addDemoData = async () => {
        try {
            const demoIdeas = [
                {
                    id: 'demo_1',
                    name: 'EcoTrack',
                    tagline: 'Sustainable living made simple',
                    description: 'EcoTrack is a mobile app that helps users track and reduce their carbon footprint through gamification.',
                    aiRating: 87,
                    votes: 23,
                    createdAt: new Date(),
                },
                {
                    id: 'demo_2',
                    name: 'MediConnect',
                    tagline: 'AI-powered healthcare assistant',
                    description: 'MediConnect is an AI-powered platform that connects patients with healthcare providers.',
                    aiRating: 92,
                    votes: 31,
                    createdAt: new Date(),
                },
                {
                    id: 'demo_3',
                    name: 'SkillSwap',
                    tagline: 'Learn skills by teaching others',
                    description: 'SkillSwap is a peer-to-peer learning platform where users can teach skills they know.',
                    aiRating: 78,
                    votes: 15,
                    createdAt: new Date(),
                }
            ];

            for (const idea of demoIdeas) {
                await addIdea(idea);
            }
        } catch (error) {
            console.error('Error adding demo data:', error);
        }
    };

    const getMedalColor = (index: number) => {
        switch (index) {
            case 0: return '#FFD700'; // Gold
            case 1: return '#C0C0C0'; // Silver
            case 2: return '#CD7F32'; // Bronze
            default: return '#6B7280'; // Gray
        }
    };

    const getMedalIcon = (index: number) => {
        switch (index) {
            case 0: return '🥇';
            case 1: return '🥈';
            case 2: return '🥉';
            default: return '🏆';
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: Colors[colorScheme ?? 'light'].background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: Colors[colorScheme ?? 'light'].text }]}>
                    🏆 Leaderboard
                </Text>
                <TouchableOpacity
                    style={styles.darkModeButton}
                    onPress={toggleDarkMode}
                    activeOpacity={0.7}
                >
                    <Text style={{ fontSize: 20 }}>
                        {darkMode ? '☀️' : '🌙'}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {topIdeas.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={[styles.emptyText, { color: Colors[colorScheme ?? 'light'].text }]}>
                            No ideas yet! Submit your first startup idea to see the leaderboard.
                        </Text>
                        <TouchableOpacity
                            style={styles.demoButton}
                            onPress={addDemoData}
                        >
                            <Text style={styles.demoButtonText}>Add Demo Ideas</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    topIdeas.map((idea, index) => (
                        <TouchableOpacity key={idea.id} style={styles.cardContainer}>
                            <LinearGradient
                                colors={
                                    index === 0
                                        ? ['#FFD700', '#FFA500'] // Gold gradient
                                        : index === 1
                                            ? ['#C0C0C0', '#A8A8A8'] // Silver gradient
                                            : index === 2
                                                ? ['#CD7F32', '#B8860B'] // Bronze gradient
                                                : ['#6366F1', '#8B5CF6'] // Purple gradient
                                }
                                style={styles.gradientCard}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <View style={styles.rankContainer}>
                                    <Text style={styles.rankIcon}>{getMedalIcon(index)}</Text>
                                    <Text style={styles.rankText}>#{index + 1}</Text>
                                </View>

                                <View style={styles.cardContent}>
                                    <Text style={styles.ideaName}>{idea.name}</Text>
                                    <Text style={styles.tagline}>{idea.tagline}</Text>

                                     <View style={styles.metricsContainer}>
                                         <View style={styles.metric}>
                                             <Text style={styles.metricIcon}>❤️</Text>
                                             <Text style={styles.metricText}>{idea.votes}</Text>
                                         </View>

                                         <View style={styles.metric}>
                                             <Text style={styles.metricIcon}>🧠</Text>
                                             <Text style={[styles.metricText, { color: AIRatingService.getScoreColor(idea.aiRating) }]}>
                                                 {idea.aiRating}
                                             </Text>
                                         </View>

                                         <View style={styles.metric}>
                                             <Text style={styles.metricIcon}>🕒</Text>
                                             <Text style={styles.metricText}>
                                                 {new Date(idea.createdAt).toLocaleDateString()}
                                             </Text>
                                         </View>
                                     </View>
                                </View>
                            </LinearGradient>
                        </TouchableOpacity>
                    ))
                )}

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: Colors[colorScheme ?? 'light'].text }]}>
                        Rankings based on community votes and AI ratings
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    darkModeButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.1)',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 100,
    },
    emptyText: {
        fontSize: 18,
        textAlign: 'center',
        opacity: 0.7,
        marginBottom: 20,
    },
    demoButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        marginTop: 10,
    },
    demoButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    cardContainer: {
        marginBottom: 16,
        borderRadius: 16,
        overflow: 'hidden',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    gradientCard: {
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    rankContainer: {
        alignItems: 'center',
        marginRight: 16,
    },
    rankIcon: {
        fontSize: 32,
        marginBottom: 4,
    },
    rankText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    cardContent: {
        flex: 1,
    },
    ideaName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    tagline: {
        fontSize: 14,
        color: '#FFFFFF',
        opacity: 0.9,
        marginBottom: 12,
    },
    metricsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
     metric: {
         flexDirection: 'row',
         alignItems: 'center',
         backgroundColor: 'rgba(255,255,255,0.2)',
         paddingHorizontal: 8,
         paddingVertical: 4,
         borderRadius: 12,
     },
     metricIcon: {
         fontSize: 14,
         marginRight: 4,
     },
     metricText: {
         color: '#FFFFFF',
         fontSize: 12,
         fontWeight: '600',
     },
    footer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        opacity: 0.6,
        textAlign: 'center',
    },
});
