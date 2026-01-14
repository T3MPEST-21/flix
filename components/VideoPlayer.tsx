import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Dimensions } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/constants';

interface VideoPlayerProps {
  videoUri: string;
  title: string;
  onClose?: () => void;
}

const { width, height } = Dimensions.get('window');

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUri, title, onClose }) => {
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const player = useVideoPlayer(videoUri, (player) => {
    player.loop = false;
    player.play();
  });

  useEffect(() => {
    const subscription = player.addListener('timeUpdate', (payload) => {
      setCurrentTime(payload.currentTime);
      setDuration(payload.currentLiveTimestamp || 0);
    });

    return () => {
      subscription?.remove();
    };
  }, [player]);

  const handlePlayPause = () => {
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  const handleSeek = (position: number) => {
    if (duration > 0) {
      const seekTime = (position * duration) / 100;
      player.currentTime = seekTime;
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (duration > 0 && currentTime > 0) {
      return (currentTime / duration) * 100;
    }
    return 0;
  };

  const skipForward = () => {
    player.currentTime = Math.min(currentTime + 10, duration);
  };

  const skipBackward = () => {
    player.currentTime = Math.max(currentTime - 10, 0);
  };

  return (
    <View style={[styles.container, isFullscreen && styles.fullscreen]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <TouchableOpacity onPress={toggleFullscreen} style={styles.fullscreenButton}>
          <Ionicons 
            name={isFullscreen ? "contract" : "expand"} 
            size={24} 
            color="white" 
          />
        </TouchableOpacity>
      </View>

      {/* Video Player */}
      <TouchableOpacity 
        style={styles.videoContainer}
        onPress={() => setShowControls(!showControls)}
        activeOpacity={1}
      >
        <VideoView
          style={styles.video}
          player={player}
          allowsFullscreen={false}
          allowsPictureInPicture={false}
          nativeControls={false}
        />

        {/* Custom Controls Overlay */}
        {showControls && (
          <View style={styles.controlsOverlay}>
            {/* Play/Pause Button */}
            <TouchableOpacity style={styles.playButton} onPress={handlePlayPause}>
              <Ionicons
                name={player.playing ? "pause" : "play"}
                size={50}
                color="white"
              />
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>

      {/* Bottom Controls */}
      {showControls && (
        <View style={styles.bottomControls}>
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <TouchableOpacity 
              style={styles.progressBar}
              onPress={(e) => {
                const { locationX } = e.nativeEvent;
                const progressBarWidth = width - 40;
                const progress = (locationX / progressBarWidth) * 100;
                handleSeek(progress);
              }}
            >
              <View 
                style={[styles.progressFill, { width: `${getProgress()}%` }]} 
              />
              <View
                style={[styles.progressThumb, { left: `${getProgress()}%` }]}
              />
            </TouchableOpacity>
          </View>

          {/* Time Display */}
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>
              {formatTime(currentTime)}
            </Text>
            <Text style={styles.timeText}>/</Text>
            <Text style={styles.timeText}>
              {formatTime(duration)}
            </Text>
          </View>

          {/* Additional Controls */}
          <View style={styles.additionalControls}>
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={() => {
                player.currentTime = 0;
                player.play();
              }}
            >
              <Ionicons name="refresh" size={24} color="white" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={skipBackward}
            >
              <Ionicons name="play-back" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.controlButton}
              onPress={skipForward}
            >
              <Ionicons name="play-forward" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  fullscreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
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
  fullscreenButton: {
    padding: 8,
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  playButton: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 50,
    padding: 20,
  },
  bottomControls: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  progressThumb: {
    position: 'absolute',
    top: -6,
    width: 16,
    height: 16,
    backgroundColor: colors.accent,
    borderRadius: 8,
    marginLeft: -8,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeText: {
    color: 'white',
    fontSize: 14,
    marginHorizontal: 4,
  },
  additionalControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButton: {
    padding: 12,
    marginHorizontal: 16,
  },
});

export default VideoPlayer;