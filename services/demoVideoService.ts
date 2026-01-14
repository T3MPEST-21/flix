// Demo video service for testing download functionality
// In a real app, you would get video URLs from your backend or streaming service

export interface DemoVideo {
  id: string;
  title: string;
  url: string;
  description: string;
  duration: string;
  size: string;
}

// These are sample video URLs for testing
// Replace with your actual video sources
export const DEMO_VIDEOS: DemoVideo[] = [
  {
    id: '1',
    title: 'Big Buck Bunny',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    description: 'A short animated film by the Blender Institute',
    duration: '10:34',
    size: '158 MB'
  },
  {
    id: '2',
    title: 'Elephant Dream',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    description: 'The first open movie made entirely with open source graphics software',
    duration: '10:53',
    size: '142 MB'
  },
  {
    id: '3',
    title: 'For Bigger Blazes',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    description: 'A sample video for testing',
    duration: '0:15',
    size: '2.3 MB'
  },
  {
    id: '4',
    title: 'For Bigger Escape',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    description: 'A sample video for testing',
    duration: '0:15',
    size: '2.8 MB'
  },
  {
    id: '5',
    title: 'Sintel',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    description: 'A short computer-animated film by the Blender Institute',
    duration: '14:48',
    size: '217 MB'
  }
];

// Get demo video URL for a movie (for testing purposes)
export const getDemoVideoUrl = async (movieId: string): Promise<string> => {
  // First try to get from movie sources
  const { movieSourceManager } = await import('./movieSources');
  const downloadUrl = await movieSourceManager.getDownloadUrl(movieId);
  
  if (downloadUrl) {
    return downloadUrl;
  }
  
  // Fall back to demo videos
  const videoIndex = parseInt(movieId) % DEMO_VIDEOS.length;
  return DEMO_VIDEOS[videoIndex].url;
};

// Get demo video info
export const getDemoVideoInfo = (movieId: string): DemoVideo | null => {
  const videoIndex = parseInt(movieId) % DEMO_VIDEOS.length;
  return DEMO_VIDEOS[videoIndex] || null;
};

// Simulate getting video URL from a streaming service
export const getMovieStreamUrl = async (movieId: string): Promise<string> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // In a real app, this would call your backend API
  // Example: const response = await fetch(`/api/movies/${movieId}/stream`);
  
  return getDemoVideoUrl(movieId);
};

// Check if movie has downloadable content
export const hasDownloadableContent = (movieId: string): boolean => {
  // In a real app, you would check if the movie has downloadable content
  // For demo, we'll say all movies with numeric IDs have downloadable content
  return !isNaN(parseInt(movieId));
};

// Get estimated download size
export const getEstimatedDownloadSize = (movieId: string): string => {
  const videoInfo = getDemoVideoInfo(movieId);
  return videoInfo?.size || '~500 MB';
};

// Legal disclaimer for users
export const DOWNLOAD_DISCLAIMER = `
⚠️ IMPORTANT LEGAL NOTICE:

This download feature is for demonstration purposes only. 

For a production app:
• Only download content you have legal rights to
• Respect copyright laws and licensing agreements
• Implement proper DRM if required
• Get proper permissions from content owners
• Consider using legitimate streaming services APIs

The demo videos used here are open source and freely available.
`;

export const showDownloadDisclaimer = (): Promise<boolean> => {
  return new Promise((resolve) => {
    // In a real app, show a proper disclaimer modal
    console.log(DOWNLOAD_DISCLAIMER);
    resolve(true);
  });
};