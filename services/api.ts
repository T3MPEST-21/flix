import MovieCard from "@/components/movieCard"

export const TMDB_CONFIG = {
    BASE_URL: 'https://api.themoviedb.org/3',
    API_KEY: process.env.EXPO_PUBLIC_MOVIE_API_KEY,
    headers: {
        accept: 'application/json',
        Authorization: `Bearer ${process.env.EXPO_PUBLIC_MOVIE_API_KEY}`
    }
}

export const fetchMovies = async ({ query }: {query: string}) => {
    const endpoint = query
    ? `${TMDB_CONFIG.BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
    : `${TMDB_CONFIG.BASE_URL}/discover/movie?sort_by=popularity.desc`

    const response = await fetch(endpoint, {
        method: 'GET',
        headers: TMDB_CONFIG.headers,
    })

    if(!response.ok) {
        // @ts-ignore 
        throw new  Error('failed to fetch movie', response.statusText)
    }

    const data = await response.json();

    return data.results;
}

export const fetchMovieDetails = async (MovieId: string) => {
    try {
        const response = await fetch(`${TMDB_CONFIG.BASE_URL}/movie/${MovieId}`, {
            method: 'GET',
            headers: TMDB_CONFIG.headers,
        });

        if(!response.ok) throw new Error(`Failed to fetch details: ${response.status} ${response.statusText}`);

        const data = await response.json()

        return data;
    } catch (error) {
        console.log(error);
        throw error;
    }
}


//const url = 'https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc';
//const options = {
//  method: 'GET',
//  headers: {
//    accept: 'application/json',
//    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJhYzQ4NTc0ZWEyYWNkZGRlNGVmZTE3MDU1ZjcxYjc5YSIsIm5iZiI6MTc1NTcwODk0OS4wNDQ5OTk4LCJzdWIiOiI2OGE1ZmUxNTZiNWQyNDUzYWZiY2I1MzkiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.XouiDyO8pDCHbCyvuxxqUdPXFPNVhV_-4JTu_LRmRwg'
//  }
//};
//
//fetch(url, options)
//  .then(res => res.json())
//  .then(json => console.log(json))
//  .catch(err => console.error(err));