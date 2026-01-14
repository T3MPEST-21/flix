// Custom Movie Server Setup - Host Your Own Content

export interface CustomMovieServerConfig {
  serverUrl: string;
  apiKey?: string;
  authToken?: string;
}

export interface CustomMovie {
  id: string;
  title: string;
  description: string;
  poster: string;
  videoUrl: string;
  downloadUrl: string;
  fileSize: number;
  duration: number;
  quality: string[];
  genre: string[];
  releaseYear: number;
  isDownloadable: boolean;
  requiresAuth: boolean;
}

export class CustomMovieServer {
  private config: CustomMovieServerConfig;

  constructor(config: CustomMovieServerConfig) {
    this.config = config;
  }

  // Get all available movies
  async getMovies(): Promise<CustomMovie[]> {
    try {
      const response = await fetch(`${this.config.serverUrl}/api/movies`, {
        headers: this.getHeaders()
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching movies:', error);
      return [];
    }
  }

  // Get specific movie details
  async getMovie(movieId: string): Promise<CustomMovie | null> {
    try {
      const response = await fetch(`${this.config.serverUrl}/api/movies/${movieId}`, {
        headers: this.getHeaders()
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching movie:', error);
      return null;
    }
  }

  // Get download URL for a movie
  async getDownloadUrl(movieId: string, quality: string = 'HD'): Promise<string | null> {
    try {
      const response = await fetch(`${this.config.serverUrl}/api/movies/${movieId}/download`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ quality })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.downloadUrl;
    } catch (error) {
      console.error('Error getting download URL:', error);
      return null;
    }
  }

  // Search movies
  async searchMovies(query: string): Promise<CustomMovie[]> {
    try {
      const response = await fetch(`${this.config.serverUrl}/api/movies/search?q=${encodeURIComponent(query)}`, {
        headers: this.getHeaders()
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error searching movies:', error);
      return [];
    }
  }

  // Check if user can download a movie
  async canDownload(movieId: string, userId?: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.serverUrl}/api/movies/${movieId}/can-download`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ userId })
      });
      
      if (!response.ok) {
        return false;
      }
      
      const data = await response.json();
      return data.canDownload;
    } catch (error) {
      console.error('Error checking download permission:', error);
      return false;
    }
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    if (this.config.apiKey) {
      headers['X-API-Key'] = this.config.apiKey;
    }

    if (this.config.authToken) {
      headers['Authorization'] = `Bearer ${this.config.authToken}`;
    }

    return headers;
  }
}

// Server Setup Instructions
export const SERVER_SETUP_INSTRUCTIONS = `
🖥️ CUSTOM MOVIE SERVER SETUP

OPTION 1: Simple Node.js Server
1. Create a new Node.js project
2. Install Express.js and Multer
3. Set up file upload endpoints
4. Create movie metadata database
5. Implement download endpoints

OPTION 2: Cloud Storage (AWS S3, Google Cloud)
1. Upload movies to cloud storage
2. Generate signed URLs for downloads
3. Create API to manage access
4. Implement user authentication
5. Set up CDN for faster delivery

OPTION 3: Self-Hosted (Plex/Jellyfin)
1. Install Plex or Jellyfin server
2. Add your movie library
3. Enable API access
4. Create custom endpoints
5. Implement mobile app integration

EXAMPLE SERVER STRUCTURE:
/api/movies              - GET all movies
/api/movies/:id          - GET specific movie
/api/movies/:id/download - POST get download URL
/api/movies/search       - GET search movies
/api/upload              - POST upload new movie
/api/auth                - POST user authentication

REQUIRED FEATURES:
✅ File upload/management
✅ User authentication
✅ Download URL generation
✅ Metadata storage
✅ Search functionality
✅ Access control
✅ File streaming
✅ Progress tracking
`;

// Example usage
export const createMovieServer = (serverUrl: string, apiKey?: string) => {
  return new CustomMovieServer({
    serverUrl,
    apiKey,
    authToken: undefined // Set this after user login
  });
};

// Local development server example
export const DEV_SERVER_CONFIG = {
  serverUrl: 'http://localhost:3000',
  apiKey: 'dev-api-key-123'
};

// Production server example
export const PROD_SERVER_CONFIG = {
  serverUrl: 'https://your-movie-api.com',
  apiKey: process.env.MOVIE_API_KEY
};

export default CustomMovieServer;