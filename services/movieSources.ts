// Unified Movie Sources - Combines TMDB metadata with downloadable content

import { Movie } from '@/interfaces/interfaces.d';
import { PublicDomainMovie, getPublicDomainMovies, getPublicDomainMovie } from './publicDomainMovies';
import { CustomMovieServer } from './customMovieServer';
import { fetchMovies, fetchMovieDetails } from './api';

export interface DownloadableMovie extends Movie {
  isDownloadable: boolean;
  downloadUrl?: string;
  fileSize?: string;
  source: 'tmdb' | 'public-domain' | 'custom-server';
  license: 'public-domain' | 'licensed' | 'subscription';
}

export class MovieSourceManager {
  private customServer?: CustomMovieServer;

  constructor(customServer?: CustomMovieServer) {
    this.customServer = customServer;
  }

  // Get all movies from all sources
  async getAllMovies(query: string = ''): Promise<DownloadableMovie[]> {
    const allMovies: DownloadableMovie[] = [];

    try {
      // 1. Get TMDB movies (metadata only)
      const tmdbMovies = await fetchMovies({ query });
      const tmdbDownloadable = tmdbMovies.map((movie: Movie) => ({
        ...movie,
        isDownloadable: false,
        source: 'tmdb' as const,
        license: 'licensed' as const
      }));

      // 2. Get public domain movies (fully downloadable)
      const publicDomainMovies = getPublicDomainMovies();
      const publicDomainDownloadable = publicDomainMovies
        .filter(movie => 
          !query || 
          movie.title.toLowerCase().includes(query.toLowerCase()) ||
          movie.description.toLowerCase().includes(query.toLowerCase())
        )
        .map(movie => this.convertPublicDomainToDownloadable(movie));

      // 3. Get custom server movies (if available)
      if (this.customServer) {
        try {
          const customMovies = query 
            ? await this.customServer.searchMovies(query)
            : await this.customServer.getMovies();
          
          const customDownloadable = customMovies.map(movie => 
            this.convertCustomToDownloadable(movie)
          );
          
          allMovies.push(...customDownloadable);
        } catch (error) {
          console.warn('Custom server unavailable:', error);
        }
      }

      // Combine all sources
      allMovies.push(...tmdbDownloadable, ...publicDomainDownloadable);

      // Sort by downloadable first, then by popularity/rating
      return allMovies.sort((a, b) => {
        if (a.isDownloadable && !b.isDownloadable) return -1;
        if (!a.isDownloadable && b.isDownloadable) return 1;
        return (b.vote_average || 0) - (a.vote_average || 0);
      });

    } catch (error) {
      console.error('Error fetching movies from all sources:', error);
      return [];
    }
  }

  // Get downloadable movies only
  async getDownloadableMovies(query: string = ''): Promise<DownloadableMovie[]> {
    const allMovies = await this.getAllMovies(query);
    return allMovies.filter(movie => movie.isDownloadable);
  }

  // Get specific movie with download info
  async getMovieWithDownloadInfo(movieId: string): Promise<DownloadableMovie | null> {
    try {
      // Check public domain first
      const publicDomainMovie = getPublicDomainMovie(movieId);
      if (publicDomainMovie) {
        return this.convertPublicDomainToDownloadable(publicDomainMovie);
      }

      // Check custom server
      if (this.customServer) {
        try {
          const customMovie = await this.customServer.getMovie(movieId);
          if (customMovie) {
            return this.convertCustomToDownloadable(customMovie);
          }
        } catch (error) {
          console.warn('Custom server error:', error);
        }
      }

      // Fall back to TMDB (not downloadable)
      const tmdbMovie = await fetchMovieDetails(movieId);
      if (tmdbMovie) {
        return {
          ...tmdbMovie,
          isDownloadable: false,
          source: 'tmdb',
          license: 'licensed'
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting movie with download info:', error);
      return null;
    }
  }

  // Get download URL for a movie
  async getDownloadUrl(movieId: string, quality: string = 'HD'): Promise<string | null> {
    try {
      // Check public domain
      const publicDomainMovie = getPublicDomainMovie(movieId);
      if (publicDomainMovie) {
        return publicDomainMovie.videoUrl;
      }

      // Check custom server
      if (this.customServer) {
        const downloadUrl = await this.customServer.getDownloadUrl(movieId, quality);
        if (downloadUrl) {
          return downloadUrl;
        }
      }

      return null;
    } catch (error) {
      console.error('Error getting download URL:', error);
      return null;
    }
  }

  // Check if user can download a movie
  async canUserDownload(movieId: string, userId?: string): Promise<boolean> {
    try {
      // Public domain movies are always downloadable
      const publicDomainMovie = getPublicDomainMovie(movieId);
      if (publicDomainMovie) {
        return true;
      }

      // Check custom server permissions
      if (this.customServer) {
        return await this.customServer.canDownload(movieId, userId);
      }

      return false;
    } catch (error) {
      console.error('Error checking download permission:', error);
      return false;
    }
  }

  // Convert public domain movie to downloadable format
  private convertPublicDomainToDownloadable(movie: PublicDomainMovie): DownloadableMovie {
    return {
      id: parseInt(movie.id.replace(/\D/g, '')) || Math.floor(Math.random() * 1000000),
      title: movie.title,
      adult: false,
      backdrop_path: movie.poster,
      genre_ids: [],
      original_language: 'en',
      original_title: movie.title,
      overview: movie.description,
      popularity: 100,
      poster_path: movie.poster,
      release_date: `${movie.year}-01-01`,
      video: true,
      vote_average: 7.0,
      vote_count: 100,
      isDownloadable: true,
      downloadUrl: movie.videoUrl,
      fileSize: movie.fileSize,
      source: 'public-domain',
      license: 'public-domain'
    };
  }

  // Convert custom server movie to downloadable format
  private convertCustomToDownloadable(movie: any): DownloadableMovie {
    return {
      id: parseInt(movie.id) || Math.floor(Math.random() * 1000000),
      title: movie.title,
      adult: false,
      backdrop_path: movie.poster,
      genre_ids: [],
      original_language: 'en',
      original_title: movie.title,
      overview: movie.description,
      popularity: 100,
      poster_path: movie.poster,
      release_date: `${movie.releaseYear}-01-01`,
      video: true,
      vote_average: 7.5,
      vote_count: 50,
      isDownloadable: movie.isDownloadable,
      downloadUrl: movie.downloadUrl,
      fileSize: movie.fileSize ? `${Math.round(movie.fileSize / 1024 / 1024)} MB` : undefined,
      source: 'custom-server',
      license: 'subscription'
    };
  }
}

// Create default instance
export const movieSourceManager = new MovieSourceManager();

// Create instance with custom server
export const createMovieSourceManager = (customServer?: CustomMovieServer) => {
  return new MovieSourceManager(customServer);
};

export default MovieSourceManager;