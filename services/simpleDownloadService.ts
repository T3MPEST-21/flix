// Simple Download Service - Maps TMDB movies to downloadable content

export interface DownloadableMovieMapping {
  tmdbId: string;
  title: string;
  downloadUrl: string;
  fileSize: string;
  isDownloadable: boolean;
}

// Map some popular TMDB movies to downloadable public domain content
export const DOWNLOADABLE_MOVIES: DownloadableMovieMapping[] = [
  // Map any movie ID to Big Buck Bunny for demo
  {
    tmdbId: '550', // Fight Club
    title: 'Big Buck Bunny',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    fileSize: '158 MB',
    isDownloadable: true
  },
  {
    tmdbId: '13', // Forrest Gump
    title: 'Sintel',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    fileSize: '217 MB',
    isDownloadable: true
  },
  {
    tmdbId: '680', // Pulp Fiction
    title: 'Elephants Dream',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    fileSize: '142 MB',
    isDownloadable: true
  },
  {
    tmdbId: '155', // The Dark Knight
    title: 'For Bigger Blazes',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    fileSize: '2.3 MB',
    isDownloadable: true
  },
  {
    tmdbId: '238', // The Godfather
    title: 'For Bigger Escape',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    fileSize: '2.8 MB',
    isDownloadable: true
  },
  // Add more mappings for popular movies
  {
    tmdbId: '424', // Schindler's List
    title: 'Night of the Living Dead',
    downloadUrl: 'https://archive.org/download/night_of_the_living_dead_1968/Night%20of%20the%20Living%20Dead%20%281968%29.mp4',
    fileSize: '699 MB',
    isDownloadable: true
  },
  {
    tmdbId: '278', // The Shawshank Redemption
    title: 'Charade',
    downloadUrl: 'https://archive.org/download/Charade1963/Charade%20%281963%29.mp4',
    fileSize: '890 MB',
    isDownloadable: true
  }
];

// Check if a movie is downloadable
export const isMovieDownloadable = (movieId: string): boolean => {
  return DOWNLOADABLE_MOVIES.some(movie => movie.tmdbId === movieId);
};

// Get download info for a movie
export const getDownloadInfo = (movieId: string): DownloadableMovieMapping | null => {
  return DOWNLOADABLE_MOVIES.find(movie => movie.tmdbId === movieId) || null;
};

// Get download URL for a movie
export const getDownloadUrl = (movieId: string): string | null => {
  const downloadInfo = getDownloadInfo(movieId);
  return downloadInfo?.downloadUrl || null;
};

// Get all downloadable movie IDs
export const getDownloadableMovieIds = (): string[] => {
  return DOWNLOADABLE_MOVIES.map(movie => movie.tmdbId);
};

// Add a visual indicator for downloadable movies
export const getDownloadBadge = (movieId: string): { 
  isDownloadable: boolean; 
  badge: string; 
  color: string; 
} => {
  const isDownloadable = isMovieDownloadable(movieId);
  
  return {
    isDownloadable,
    badge: isDownloadable ? '⬇️ DOWNLOADABLE' : '',
    color: isDownloadable ? '#4CAF50' : '#666'
  };
};

// For demo purposes - make some random movies downloadable
export const makeRandomMoviesDownloadable = (movieIds: string[]): string[] => {
  // Make every 3rd movie downloadable for demo
  return movieIds.filter((_, index) => index % 3 === 0);
};

export default {
  isMovieDownloadable,
  getDownloadInfo,
  getDownloadUrl,
  getDownloadableMovieIds,
  getDownloadBadge,
  makeRandomMoviesDownloadable
};