import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/constants';
import * as Sharing from 'expo-sharing';

interface SimpleVideoPlayerProps {
  videoUri: string;
  title: string;
  onClose?: () => void;
}

const SimpleVideoPlayer: React.FC<SimpleVideoPlayerProps> = ({ videoUri, title, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handlePlayInExternalPlayer = async () => {
    try {
      setIsLoading(true);
      
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Error', 'Cannot open video player on this device');
        return;
      }

      // Open the video file with external apps (like VLC, default video player, etc.)
      await Sharing.shareAsync(videoUri, {
        mimeType: 'video/mp4',
        dialogTitle: `Play ${title}`,
      });
    } catch (error) {
      console.error('Error opening video:', error);
      Alert.alert('Error', 'Failed to open video player');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
      </View>

      {/* Video Player Placeholder */}
      <View style={styles.videoContainer}>
        <View style={styles.playerPlaceholder}>
          <Ionicons name="play-circle" size={120} color={colors.accent} />
          <Text style={styles.placeholderTitle}>{title}</Text>
          <Text style={styles.placeholderSubtitle}>
            Tap below to play in your device's video player
          </Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={styles.playButton} 
          onPress={handlePlayInExternalPlayer}
          disabled={isLoading}
        >
          {isLoading ? (
            <View style={styles.buttonContent}>
              <Ionicons name="hourglass" size={24} color="white" />
              <Text style={styles.buttonText}>Opening...</Text>
            </View>
          ) : (
            <View style={styles.buttonContent}>
              <Ionicons name="play" size={24} color="white" />
              <Text style={styles.buttonText}>Play Video</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.infoText}>
          This will open the video in your device's default video player or allow you to choose an app like VLC, MX Player, etc.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  closeButton: {
    padding: 8,
  },
  title: {
    flex: 1,
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 16,
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  playerPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  placeholderTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  placeholderSubtitle: {
    color: colors.light.dim,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  controls: {
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  playButton: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  infoText: {
    color: colors.light.dim,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default SimpleVideoPlayer;