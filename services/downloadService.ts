import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

export interface DownloadProgress {
  totalBytesWritten: number;
  totalBytesExpectedToWrite: number;
  progress: number;
}

export interface DownloadedMovie {
  id: string;
  title: string;
  localUri: string;
  downloadDate: string;
  fileSize: number;
  originalUrl: string;
}

class DownloadService {
  private downloadDirectory: string;
  private downloadsKey = 'downloaded_movies';

  constructor() {
    this.downloadDirectory = `${FileSystem.documentDirectory}downloads/`;
  }

  // Initialize download directory
  async initializeDownloadDirectory(): Promise<void> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.downloadDirectory);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.downloadDirectory, { intermediates: true });
      }
    } catch (error) {
      console.error('Error initializing download directory:', error);
      throw error;
    }
  }

  // Download a movie file
  async downloadMovie(
    movieId: string,
    title: string,
    videoUrl: string,
    onProgress?: (progress: DownloadProgress) => void
  ): Promise<string> {
    try {
      await this.initializeDownloadDirectory();

      // Clean filename for file system
      const cleanTitle = title.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
      const fileName = `${cleanTitle}_${movieId}.mp4`;
      const localUri = `${this.downloadDirectory}${fileName}`;

      // Check if file already exists
      const fileInfo = await FileSystem.getInfoAsync(localUri);
      if (fileInfo.exists) {
        throw new Error('Movie already downloaded');
      }

      // Start download with progress tracking
      const downloadResumable = FileSystem.createDownloadResumable(
        videoUrl,
        localUri,
        {},
        (downloadProgress) => {
          const progress: DownloadProgress = {
            totalBytesWritten: downloadProgress.totalBytesWritten,
            totalBytesExpectedToWrite: downloadProgress.totalBytesExpectedToWrite,
            progress: downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite
          };
          onProgress?.(progress);
        }
      );

      const result = await downloadResumable.downloadAsync();
      
      if (!result) {
        throw new Error('Download failed');
      }

      // Get file size
      const finalFileInfo = await FileSystem.getInfoAsync(result.uri);
      const fileSize = finalFileInfo.size || 0;

      // Save download info to storage
      const downloadedMovie: DownloadedMovie = {
        id: movieId,
        title,
        localUri: result.uri,
        downloadDate: new Date().toISOString(),
        fileSize,
        originalUrl: videoUrl
      };

      await this.saveDownloadInfo(downloadedMovie);

      return result.uri;
    } catch (error) {
      console.error('Download error:', error);
      throw error;
    }
  }

  // Save download info to AsyncStorage
  private async saveDownloadInfo(downloadedMovie: DownloadedMovie): Promise<void> {
    try {
      const existingDownloads = await this.getDownloadedMovies();
      const updatedDownloads = [...existingDownloads, downloadedMovie];
      
      // Store in a simple JSON file for persistence
      const downloadsFile = `${FileSystem.documentDirectory}downloads_info.json`;
      await FileSystem.writeAsStringAsync(downloadsFile, JSON.stringify(updatedDownloads));
    } catch (error) {
      console.error('Error saving download info:', error);
    }
  }

  // Get all downloaded movies
  async getDownloadedMovies(): Promise<DownloadedMovie[]> {
    try {
      const downloadsFile = `${FileSystem.documentDirectory}downloads_info.json`;
      const fileInfo = await FileSystem.getInfoAsync(downloadsFile);
      
      if (!fileInfo.exists) {
        return [];
      }

      const content = await FileSystem.readAsStringAsync(downloadsFile);
      return JSON.parse(content) as DownloadedMovie[];
    } catch (error) {
      console.error('Error getting downloaded movies:', error);
      return [];
    }
  }

  // Delete a downloaded movie
  async deleteDownloadedMovie(movieId: string): Promise<void> {
    try {
      const downloads = await this.getDownloadedMovies();
      const movieToDelete = downloads.find(movie => movie.id === movieId);
      
      if (!movieToDelete) {
        throw new Error('Movie not found in downloads');
      }

      // Delete the file
      await FileSystem.deleteAsync(movieToDelete.localUri);

      // Update downloads list
      const updatedDownloads = downloads.filter(movie => movie.id !== movieId);
      const downloadsFile = `${FileSystem.documentDirectory}downloads_info.json`;
      await FileSystem.writeAsStringAsync(downloadsFile, JSON.stringify(updatedDownloads));
    } catch (error) {
      console.error('Error deleting movie:', error);
      throw error;
    }
  }

  // Share movie file with other apps
  async shareMovie(movieId: string): Promise<void> {
    try {
      const downloads = await this.getDownloadedMovies();
      const movie = downloads.find(m => m.id === movieId);
      
      if (!movie) {
        throw new Error('Movie not found');
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Error', 'Sharing is not available on this device');
        return;
      }

      await Sharing.shareAsync(movie.localUri, {
        mimeType: 'video/mp4',
        dialogTitle: `Share ${movie.title}`
      });
    } catch (error) {
      console.error('Error sharing movie:', error);
      throw error;
    }
  }

  // Save to device gallery (requires permissions and development build)
  async saveToGallery(movieId: string): Promise<void> {
    try {
      // Check if running in Expo Go
      const isExpoGo = __DEV__ && !process.env.EXPO_ROUTER_APP_ROOT;
      
      if (isExpoGo) {
        Alert.alert(
          'Development Build Required',
          'Saving to gallery requires a development build. In Expo Go, you can only share files with other apps.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Share Instead', 
              onPress: () => this.shareMovie(movieId) 
            }
          ]
        );
        return;
      }

      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required', 
          'Please grant media library permissions to save movies to gallery',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Share Instead', 
              onPress: () => this.shareMovie(movieId) 
            }
          ]
        );
        return;
      }

      const downloads = await this.getDownloadedMovies();
      const movie = downloads.find(m => m.id === movieId);
      
      if (!movie) {
        throw new Error('Movie not found');
      }

      // Save to gallery
      const asset = await MediaLibrary.createAssetAsync(movie.localUri);
      await MediaLibrary.createAlbumAsync('Downloaded Movies', asset, false);
      
      Alert.alert('Success', `${movie.title} saved to gallery!`);
    } catch (error) {
      console.error('Error saving to gallery:', error);
      Alert.alert(
        'Error', 
        'Failed to save movie to gallery. Would you like to share it instead?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Share', 
            onPress: () => this.shareMovie(movieId) 
          }
        ]
      );
    }
  }

  // Get download progress for active downloads
  async pauseDownload(movieId: string): Promise<void> {
    // Implementation for pausing downloads
    // This would require storing download resumable objects
  }

  async resumeDownload(movieId: string): Promise<void> {
    // Implementation for resuming downloads
  }

  // Format file size for display
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Check available storage space
  async getAvailableSpace(): Promise<number> {
    try {
      const freeDiskStorage = await FileSystem.getFreeDiskStorageAsync();
      return freeDiskStorage;
    } catch (error) {
      console.error('Error getting available space:', error);
      return 0;
    }
  }
}

export default new DownloadService();