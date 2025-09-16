import { Colors } from '@/constants/theme';
import { useAppColorScheme } from '@/hooks/use-app-color-scheme';
import { useAppStore } from '@/store/useAppStore';
import { SORT_OPTIONS } from '@/types';
import { AIRatingService } from '@/utils/aiRating';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function BrowseScreen() {
  const colorScheme = useAppColorScheme();
  const {
    loadData,
    getSortedIdeas,
    setSortBy,
    sortBy,
    voteForIdea,
    hasUserVoted,
    darkMode,
    toggleDarkMode,
    addIdea
  } = useAppStore();

  const [expandedIdeas, setExpandedIdeas] = useState<Set<string>>(new Set());
  const [showSortModal, setShowSortModal] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  // Refresh data when returning to this screen
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const ideas = getSortedIdeas();
  const userId = 'demo_user_123'; // Consistent user ID for demo

  // Debug function to add demo data
  const addDemoData = async () => {
    try {
      const demoIdea = {
        id: 'demo_' + Date.now(),
        name: 'AI Learning Assistant',
        tagline: 'Personalized AI tutor for students',
        description: 'An AI-powered learning platform that adapts to individual student learning styles and provides personalized tutoring sessions. The platform uses machine learning to identify knowledge gaps and creates custom study plans. Features include interactive lessons, progress tracking, and real-time feedback to help students excel in their studies.',
        aiRating: 89,
        votes: 0,
        createdAt: new Date(),
      };

      await addIdea(demoIdea);
      Alert.alert('Demo Data Added! 🎉', 'Check the Browse tab to see the new idea');
    } catch (error) {
      console.error('Error adding demo data:', error);
    }
  };

  const toggleExpanded = (ideaId: string) => {
    const newExpanded = new Set(expandedIdeas);
    if (newExpanded.has(ideaId)) {
      newExpanded.delete(ideaId);
    } else {
      newExpanded.add(ideaId);
    }
    setExpandedIdeas(newExpanded);
  };

  const handleVote = async (ideaId: string) => {
    try {
      const hasVoted = hasUserVoted(ideaId, userId);
      await voteForIdea(ideaId, userId);

      Alert.alert(
        hasVoted ? 'Vote Removed! 👎' : 'Vote Cast! 👍',
        hasVoted ? 'Your vote has been removed' : 'Thanks for voting on this idea'
      );
    } catch (error) {
      Alert.alert('Vote Failed', 'Please try again later');
    }
  };

  const handleShare = async (idea: any) => {
    try {
      await Share.share({
        message: `Check out this startup idea: "${idea.name}" - ${idea.tagline}\n\nDescription: ${idea.description}\n\nAI Rating: ${idea.aiRating}/100`,
        title: idea.name,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const openDetailModal = (idea: any) => {
    setSelectedIdea(idea);
    setShowDetailModal(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors[colorScheme ?? 'light'].background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: Colors[colorScheme ?? 'light'].text }]}>
          🔍 Browse Ideas
        </Text>
        <View style={styles.headerButtons}>
          {ideas.length === 0 && (
            <TouchableOpacity
              style={styles.demoButton}
              onPress={addDemoData}
              activeOpacity={0.7}
            >
              <Text style={styles.demoButtonIcon}>➕</Text>
              <Text style={styles.demoButtonText}>Add Demo</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setShowSortModal(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.sortIcon}>⇅</Text>
            <Text style={[styles.sortButtonText, { color: Colors[colorScheme ?? 'light'].text }]}>
              Sort
            </Text>
          </TouchableOpacity>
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
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {ideas.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: Colors[colorScheme ?? 'light'].text }]}>
              No ideas yet! Submit your first startup idea to get started.
            </Text>
          </View>
        ) : (
          ideas.map((idea) => {
            const isExpanded = expandedIdeas.has(idea.id);
            const userHasVoted = hasUserVoted(idea.id, userId);

            return (
              <TouchableOpacity
                key={`idea-${idea.id}`}
                style={styles.ideaCard}
                onPress={() => openDetailModal(idea)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#667eea', '#764ba2']}
                  style={styles.gradientCard}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.titleContainer}>
                      <Text style={styles.ideaName}>{idea.name}</Text>
                      <Text style={styles.tagline}>{idea.tagline}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.shareButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        handleShare(idea);
                      }}
                    >
                      <Text style={styles.shareIcon}>📤</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.description} numberOfLines={isExpanded ? 0 : 3}>
                    {idea.description}
                  </Text>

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

                  <View style={styles.actionsContainer}>
                    <TouchableOpacity
                      style={[
                        styles.voteButton,
                        { backgroundColor: userHasVoted ? '#4CAF50' : 'rgba(255,255,255,0.3)' }
                      ]}
                      onPress={(e) => {
                        e.stopPropagation();
                        handleVote(idea.id);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.voteButtonIcon}>
                        {userHasVoted ? '❤️' : '🤍'}
                      </Text>
                      <Text style={styles.voteButtonText}>
                        {userHasVoted ? 'Voted' : 'Vote'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.readMoreButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleExpanded(idea.id);
                      }}
                    >
                      <Text style={styles.readMoreText}>
                        {isExpanded ? 'Read Less' : 'Read More'}
                      </Text>
                      <Text style={styles.readMoreIcon}>
                        {isExpanded ? "▲" : "▼"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Sort Modal */}
      <Modal
        visible={showSortModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSortModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: Colors[colorScheme ?? 'light'].background }]}>
            <Text style={[styles.modalTitle, { color: Colors[colorScheme ?? 'light'].text }]}>
              Sort Ideas
            </Text>
            {SORT_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.sortOption,
                  { backgroundColor: sortBy === option.value ? '#667eea' : 'transparent' }
                ]}
                onPress={() => {
                  setSortBy(option.value);
                  setShowSortModal(false);
                }}
              >
                <Text style={[
                  styles.sortOptionText,
                  { color: sortBy === option.value ? '#FFFFFF' : Colors[colorScheme ?? 'light'].text }
                ]}>
                  {option.label}
                </Text>
                {sortBy === option.value && (
                  <Text style={styles.checkmarkIcon}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowSortModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Detail Modal */}
      <Modal
        visible={showDetailModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.detailModalContent, { backgroundColor: Colors[colorScheme ?? 'light'].background }]}>
            <ScrollView>
              {selectedIdea && (
                <>
                  <Text style={[styles.detailTitle, { color: Colors[colorScheme ?? 'light'].text }]}>
                    {selectedIdea.name}
                  </Text>
                  <Text style={[styles.detailTagline, { color: Colors[colorScheme ?? 'light'].text }]}>
                    {selectedIdea.tagline}
                  </Text>
                  <Text style={[styles.detailDescription, { color: Colors[colorScheme ?? 'light'].text }]}>
                    {selectedIdea.description}
                  </Text>
                  <View style={styles.detailMetrics}>
                    <View style={styles.detailMetric}>
                      <Text style={styles.detailMetricIcon}>❤️</Text>
                      <Text style={[styles.detailMetricText, { color: Colors[colorScheme ?? 'light'].text }]}>
                        {selectedIdea.votes} votes
                      </Text>
                    </View>
                    <View style={styles.detailMetric}>
                      <Text style={styles.detailMetricIcon}>🧠</Text>
                      <Text style={[styles.detailMetricText, { color: AIRatingService.getScoreColor(selectedIdea.aiRating) }]}>
                        AI Rating: {selectedIdea.aiRating}/100
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowDetailModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  demoButtonIcon: {
    fontSize: 16,
    color: '#4CAF50',
  },
  demoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  sortIcon: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  sortButtonText: {
    fontSize: 14,
    fontWeight: '600',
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
  },
  ideaCard: {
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
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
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
  },
  shareButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  shareIcon: {
    fontSize: 18,
  },
  description: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 22,
    marginBottom: 16,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
    minHeight: 40,
  },
  voteButtonIcon: {
    fontSize: 16,
  },
  voteButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readMoreText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  readMoreIcon: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  sortOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  checkmarkIcon: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  closeButton: {
    backgroundColor: '#667eea',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  detailModalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 16,
    padding: 20,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailTagline: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 16,
  },
  detailDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  detailMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  detailMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailMetricIcon: {
    fontSize: 18,
  },
  detailMetricText: {
    fontSize: 16,
    fontWeight: '600',
  },
});