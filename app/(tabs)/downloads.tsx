import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Image,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/constants';
import downloadService, { DownloadedMovie } from '@/services/downloadService';
import SimpleVideoPlayer from '@/components/SimpleVideoPlayer';

const Downloads = () => {
  const [downloadedMovies, setDownloadedMovies] = useState<DownloadedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<DownloadedMovie | null>(null);
  const [showPlayer, setShowPlayer] = useState(false);

  useEffect(() => {
    loadDownloadedMovies();
  }, []);

  const loadDownloadedMovies = async () => {
    try {
      setLoading(true);
      const movies = await downloadService.getDownloadedMovies();
      setDownloadedMovies(movies);
    } catch (error) {
      console.error('Error loading downloaded movies:', error);
      Alert.alert('Error', 'Failed to load downloaded movies');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMovie = (movie: DownloadedMovie) => {
    Alert.alert(
      'Delete Movie',
      `Are you sure you want to delete "${movie.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await downloadService.deleteDownloadedMovie(movie.id);
              await loadDownloadedMovies();
              Alert.alert('Success', 'Movie deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete movie');
            }
          },
        },
      ]
    );
  };

  const handleShareMovie = async (movie: DownloadedMovie) => {
    try {
      await downloadService.shareMovie(movie.id);
    } catch (error) {
      Alert.alert('Error', 'Failed to share movie');
    }
  };

  const handleSaveToGallery = async (movie: DownloadedMovie) => {
    try {
      await downloadService.saveToGallery(movie.id);
    } catch (error) {
      Alert.alert('Error', 'Failed to save to gallery');
    }
  };

  const handlePlayMovie = (movie: DownloadedMovie) => {
    setSelectedMovie(movie);
    setShowPlayer(true);
  };

  const renderMovieItem = ({ item }: { item: DownloadedMovie }) => (
    <View style={styles.movieItem}>
      <TouchableOpacity 
        style={styles.movieContent}
        onPress={() => handlePlayMovie(item)}
      >
        <View style={styles.movieInfo}>
          <Text style={styles.movieTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.movieDetails}>
            Downloaded: {new Date(item.downloadDate).toLocaleDateString()}
          </Text>
          <Text style={styles.movieDetails}>
            Size: {downloadService.formatFileSize(item.fileSize)}
          </Text>
        </View>
        
        <View style={styles.playIconContainer}>
          <Ionicons name="play-circle" size={50} color={colors.accent} />
        </View>
      </TouchableOpacity>

      <View style={styles.movieActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleShareMovie(item)}
        >
          <Ionicons name="share-outline" size={24} color={colors.accent} />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleSaveToGallery(item)}
        >
          <Ionicons name="download-outline" size={24} color={colors.accent} />
          <Text style={styles.actionText}>Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteMovie(item)}
        >
          <Ionicons name="trash-outline" size={24} color={colors.error} />
          <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="download-outline" size={80} color={colors.light.dim} />
      <Text style={styles.emptyTitle}>No Downloaded Movies</Text>
      <Text style={styles.emptySubtitle}>
        Download movies to watch them offline
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Loading downloads...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/background.png')}
        style={styles.background}
        resizeMode="cover"
      />

      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require('../../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.headerTitle}>Downloads</Text>
      </View>

      {/* Downloads List */}
      <FlatList
        data={downloadedMovies}
        renderItem={renderMovieItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Video Player Modal */}
      <Modal
        visible={showPlayer}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowPlayer(false)}
      >
        {selectedMovie && (
          <SimpleVideoPlayer
            videoUri={selectedMovie.localUri}
            title={selectedMovie.title}
            onClose={() => {
              setShowPlayer(false);
              setSelectedMovie(null);
            }}
          />
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  movieItem: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  movieContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  movieInfo: {
    flex: 1,
    marginRight: 16,
  },
  movieTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  movieDetails: {
    fontSize: 14,
    color: colors.light.dim,
    marginBottom: 4,
  },
  playIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  movieActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  actionButton: {
    alignItems: 'center',
    padding: 8,
  },
  actionText: {
    fontSize: 12,
    color: colors.accent,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: colors.light.dim,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 16,
  },
});

export default Downloads;