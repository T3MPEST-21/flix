// Public Domain Movie Sources - Legal and Free to Use

export interface PublicDomainMovie {
  id: string;
  title: string;
  year: number;
  description: string;
  poster: string;
  videoUrl: string;
  fileSize: string;
  duration: string;
  genre: string[];
}

// Internet Archive - Massive collection of public domain movies
export const INTERNET_ARCHIVE_MOVIES: PublicDomainMovie[] = [
  {
    id: 'night_of_living_dead_1968',
    title: 'Night of the Living Dead',
    year: 1968,
    description: 'Classic zombie horror film by George A. Romero',
    poster: 'https://archive.org/download/night_of_the_living_dead_1968/night_of_the_living_dead_1968.thumbs/Night%20of%20the%20Living%20Dead%20%281968%29_000001.jpg',
    videoUrl: 'https://archive.org/download/night_of_the_living_dead_1968/Night%20of%20the%20Living%20Dead%20%281968%29.mp4',
    fileSize: '699 MB',
    duration: '96 min',
    genre: ['Horror', 'Thriller']
  },
  {
    id: 'plan_9_from_outer_space',
    title: 'Plan 9 from Outer Space',
    year: 1959,
    description: 'Ed Wood\'s infamous sci-fi B-movie',
    poster: 'https://archive.org/download/Plan9FromOuterSpace1959/Plan9FromOuterSpace1959.thumbs/Plan%209%20from%20Outer%20Space_000001.jpg',
    videoUrl: 'https://archive.org/download/Plan9FromOuterSpace1959/Plan%209%20from%20Outer%20Space.mp4',
    fileSize: '512 MB',
    duration: '79 min',
    genre: ['Sci-Fi', 'Horror']
  },
  {
    id: 'metropolis_1927',
    title: 'Metropolis',
    year: 1927,
    description: 'Fritz Lang\'s groundbreaking silent sci-fi epic',
    poster: 'https://archive.org/download/Metropolis1927_201712/Metropolis1927_201712.thumbs/Metropolis%20%281927%29_000001.jpg',
    videoUrl: 'https://archive.org/download/Metropolis1927_201712/Metropolis%20%281927%29.mp4',
    fileSize: '1.2 GB',
    duration: '153 min',
    genre: ['Sci-Fi', 'Drama']
  },
  {
    id: 'charade_1963',
    title: 'Charade',
    year: 1963,
    description: 'Cary Grant and Audrey Hepburn thriller',
    poster: 'https://archive.org/download/Charade1963/Charade1963.thumbs/Charade%20%281963%29_000001.jpg',
    videoUrl: 'https://archive.org/download/Charade1963/Charade%20%281963%29.mp4',
    fileSize: '890 MB',
    duration: '113 min',
    genre: ['Thriller', 'Romance']
  },
  {
    id: 'his_girl_friday',
    title: 'His Girl Friday',
    year: 1940,
    description: 'Howard Hawks screwball comedy classic',
    poster: 'https://archive.org/download/HisGirlFriday1940/HisGirlFriday1940.thumbs/His%20Girl%20Friday%20%281940%29_000001.jpg',
    videoUrl: 'https://archive.org/download/HisGirlFriday1940/His%20Girl%20Friday%20%281940%29.mp4',
    fileSize: '654 MB',
    duration: '92 min',
    genre: ['Comedy', 'Drama']
  }
];

// Creative Commons Movies - Modern films with open licenses
export const CREATIVE_COMMONS_MOVIES: PublicDomainMovie[] = [
  {
    id: 'big_buck_bunny',
    title: 'Big Buck Bunny',
    year: 2008,
    description: 'Blender Foundation\'s animated short film',
    poster: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    fileSize: '158 MB',
    duration: '10 min',
    genre: ['Animation', 'Comedy']
  },
  {
    id: 'sintel',
    title: 'Sintel',
    year: 2010,
    description: 'Blender Foundation\'s fantasy adventure',
    poster: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/Sintel.jpg',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    fileSize: '217 MB',
    duration: '15 min',
    genre: ['Animation', 'Fantasy']
  },
  {
    id: 'elephants_dream',
    title: 'Elephants Dream',
    year: 2006,
    description: 'First open movie made with Blender',
    poster: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    fileSize: '142 MB',
    duration: '11 min',
    genre: ['Animation', 'Sci-Fi']
  }
];

// API Functions
export const getPublicDomainMovies = (): PublicDomainMovie[] => {
  return [...INTERNET_ARCHIVE_MOVIES, ...CREATIVE_COMMONS_MOVIES];
};

export const getPublicDomainMovie = (id: string): PublicDomainMovie | null => {
  const allMovies = getPublicDomainMovies();
  return allMovies.find(movie => movie.id === id) || null;
};

export const searchPublicDomainMovies = (query: string): PublicDomainMovie[] => {
  const allMovies = getPublicDomainMovies();
  return allMovies.filter(movie => 
    movie.title.toLowerCase().includes(query.toLowerCase()) ||
    movie.description.toLowerCase().includes(query.toLowerCase()) ||
    movie.genre.some(g => g.toLowerCase().includes(query.toLowerCase()))
  );
};

// Internet Archive API Integration
export const fetchInternetArchiveMovies = async (query: string = 'movies'): Promise<PublicDomainMovie[]> => {
  try {
    const response = await fetch(
      `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}&fl=identifier,title,description,date,downloads&rows=50&page=1&output=json&mediatype=movies`
    );
    
    const data = await response.json();
    
    return data.response.docs.map((item: any) => ({
      id: item.identifier,
      title: item.title || 'Unknown Title',
      year: parseInt(item.date?.substring(0, 4)) || 0,
      description: item.description || 'No description available',
      poster: `https://archive.org/services/img/${item.identifier}`,
      videoUrl: `https://archive.org/download/${item.identifier}/${item.identifier}.mp4`,
      fileSize: 'Unknown',
      duration: 'Unknown',
      genre: ['Public Domain']
    }));
  } catch (error) {
    console.error('Error fetching Internet Archive movies:', error);
    return [];
  }
};

// Legal Notice
export const PUBLIC_DOMAIN_NOTICE = `
📚 PUBLIC DOMAIN MOVIES

These movies are in the public domain, meaning:
✅ Free to download and distribute
✅ No copyright restrictions
✅ Legal for commercial use
✅ Can be modified and redistributed

Sources:
• Internet Archive (archive.org)
• Creative Commons licensed content
• Expired copyright works
• Government produced content

Always verify the license status before using in production.
`;