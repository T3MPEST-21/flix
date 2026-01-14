import React, { useState, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/constants';
import downloadService, { DownloadProgress } from '@/services/downloadService';

interface DownloadButtonProps {
  movieId: string;
  movieTitle: string;
  videoUrl: string;
  onDownloadComplete?: () => void;
}

type DownloadState = 'idle' | 'downloading' | 'completed' | 'error';

const DownloadButton: React.FC<DownloadButtonProps> = ({
  movieId,
  movieTitle,
  videoUrl,
  onDownloadComplete,
}) => {
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [isAlreadyDownloaded, setIsAlreadyDownloaded] = useState(false);

  useEffect(() => {
    checkIfAlreadyDownloaded();
  }, [movieId]);

  const checkIfAlreadyDownloaded = async () => {
    try {
      const downloads = await downloadService.getDownloadedMovies();
      const isDownloaded = downloads.some(movie => movie.id === movieId);
      setIsAlreadyDownloaded(isDownloaded);
      if (isDownloaded) {
        setDownloadState('completed');
      }
    } catch (error) {
      console.error('Error checking download status:', error);
    }
  };

  const handleDownload = async () => {
    if (isAlreadyDownloaded) {
      Alert.alert('Already Downloaded', 'This movie is already in your downloads');
      return;
    }

    // Check available storage space
    const availableSpace = await downloadService.getAvailableSpace();
    const requiredSpace = 1024 * 1024 * 1024; // Assume 1GB minimum

    if (availableSpace < requiredSpace) {
      Alert.alert(
        'Insufficient Storage',
        'You need at least 1GB of free space to download movies'
      );
      return;
    }

    Alert.alert(
      'Download Movie',
      `Download "${movieTitle}"? This may use significant data and storage.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download',
          onPress: startDownload,
        },
      ]
    );
  };

  const startDownload = async () => {
    try {
      setDownloadState('downloading');
      setProgress(null);

      await downloadService.downloadMovie(
        movieId,
        movieTitle,
        videoUrl,
        (downloadProgress) => {
          setProgress(downloadProgress);
        }
      );

      setDownloadState('completed');
      setIsAlreadyDownloaded(true);
      onDownloadComplete?.();
      
      Alert.alert('Success', `"${movieTitle}" downloaded successfully!`);
    } catch (error) {
      setDownloadState('error');
      console.error('Download error:', error);
      
      let errorMessage = 'Failed to download movie';
      if (error instanceof Error) {
        if (error.message.includes('already downloaded')) {
          errorMessage = 'Movie already downloaded';
          setIsAlreadyDownloaded(true);
          setDownloadState('completed');
        } else {
          errorMessage = error.message;
        }
      }
      
      Alert.alert('Download Error', errorMessage);
    }
  };

  const getButtonContent = () => {
    switch (downloadState) {
      case 'downloading':
        return (
          <View style={styles.downloadingContent}>
            <ActivityIndicator size="small" color="white" />
            <Text style={styles.buttonText}>
              {progress 
                ? `${Math.round(progress.progress * 100)}%`
                : 'Starting...'
              }
            </Text>
          </View>
        );
      
      case 'completed':
        return (
          <View style={styles.buttonContent}>
            <Ionicons name="checkmark-circle" size={20} color="white" />
            <Text style={styles.buttonText}>Downloaded</Text>
          </View>
        );
      
      case 'error':
        return (
          <View style={styles.buttonContent}>
            <Ionicons name="refresh" size={20} color="white" />
            <Text style={styles.buttonText}>Retry</Text>
          </View>
        );
      
      default:
        return (
          <View style={styles.buttonContent}>
            <Ionicons name="download-outline" size={20} color="white" />
            <Text style={styles.buttonText}>Download</Text>
          </View>
        );
    }
  };

  const getButtonStyle = () => {
    switch (downloadState) {
      case 'downloading':
        return [styles.button, styles.downloadingButton];
      case 'completed':
        return [styles.button, styles.completedButton];
      case 'error':
        return [styles.button, styles.errorButton];
      default:
        return styles.button;
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={getButtonStyle()}
        onPress={handleDownload}
        disabled={downloadState === 'downloading'}
      >
        {getButtonContent()}
      </TouchableOpacity>
      
      {/* Progress Bar */}
      {downloadState === 'downloading' && progress && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${progress.progress * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {downloadService.formatFileSize(progress.totalBytesWritten)} / {' '}
            {downloadService.formatFileSize(progress.totalBytesExpectedToWrite)}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  button: {
    backgroundColor: colors.download,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  downloadingButton: {
    backgroundColor: colors.dark.md,
  },
  completedButton: {
    backgroundColor: '#4CAF50',
  },
  errorButton: {
    backgroundColor: colors.error,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  downloadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  progressContainer: {
    marginTop: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  progressText: {
    color: colors.light.dim,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});

export default DownloadButton;