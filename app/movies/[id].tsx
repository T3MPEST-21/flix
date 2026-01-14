import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useState, useEffect } from 'react'
import { colors } from '@/constants/constants'
import { router, useLocalSearchParams } from 'expo-router'
import useFetch from '@/services/useFetch'
import { fetchMovieDetails } from '@/services/api'
import { Ionicons } from '@expo/vector-icons'
import DownloadButton from '@/components/DownloadButton'
import { isMovieDownloadable, getDownloadUrl, getDownloadBadge } from '@/services/simpleDownloadService'


interface MovieInfoProps {
  label: string;
  value?: string | number | null;
}

const MovieInfo = ({label, value}: MovieInfoProps) => (
  <View style={styles.movieInfo}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value || 'N/A'}</Text>
  </View>
)

const MovieDetails = () => {
  const { id } = useLocalSearchParams()
  const {data: movie, loading} = useFetch(() => fetchMovieDetails(id as string));

  // Check if this movie is downloadable
  const canDownload = isMovieDownloadable(id as string);
  const downloadUrl = getDownloadUrl(id as string);
  const downloadBadge = getDownloadBadge(id as string);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{paddingBottom: 80, paddingHorizontal: 10}}>
        <View>
          <Image source={{uri: `https://image.tmdb.org/t/p/w500${movie?.poster_url}`}}
            style={{width: '100%', height: 550}}  
            resizeMode='cover'
          />
        </View>

        <View style={styles.titleContainer}> 
          <Text style={styles.title}>{movie?.title}</Text>
          {/* Download Badge */}
          {downloadBadge.isDownloadable && (
            <View style={styles.downloadBadge}>
              <Ionicons name="download" size={16} color="#4CAF50" />
              <Text style={styles.downloadBadgeText}>DOWNLOADABLE</Text>
            </View>
          )}
        </View>

        <View style={styles.relContainer}>
          <Text style={styles.releaseDate}>{movie?.release_date?.split('-')[0]}</Text>
          <Text style={styles.releaseDate}>{movie?.run_time}m</Text>
        </View>

        <View style={styles.iconContainer}>
          <Ionicons  name='star' color='#f59937f1' size={10} />
          <Text style={{color: '#fff', fontWeight: 'bold', fontSize: 10}}>{Math.round(movie?.vote_average ?? 0)}/10</Text>
          <Text style={{color: '#fff', fontSize: 10}}> ({movie?.vote_count} votes) </Text>
        </View>

        <MovieInfo label="Overview" value={movie?.overview} />
        <MovieInfo label="Genres" value={movie?.genres?.map((g: {name: string}) => g.name).join('-') || 'N/A'} />

        <View style={{flexDirection: 'row', width: '50%', justifyContent: 'space-between'}}>
          <MovieInfo label="Budget" value={`$${movie?.budget / 1_000_000} million`} />
        <MovieInfo label="Revenue" value={`$${Math.round(movie?.revenue) / 1_000_000}`} />
        </View>

        <MovieInfo label="Produntion Companies" value={movie?.production_companies.map((c: {name: string}) => c.name).join('-') || 'N/A'} />
        
        {/* Download Button */}
        {movie && canDownload && downloadUrl && (
          <View style={styles.downloadSection}>
            <DownloadButton
              movieId={id as string}
              movieTitle={movie.title}
              videoUrl={downloadUrl}
              onDownloadComplete={() => {
                // Optional: Show success message or navigate to downloads
              }}
            />
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.backButton} onPress={router.back}>
        <Ionicons name='arrow-back' color='#fff' size={10} />
        <Text style={{color: '#fff', fontWeight: 'semibold', marginHorizontal: 10}}>Go back</Text>
      </TouchableOpacity>
    </View>
  )
}

export default MovieDetails

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    flex: 1
  },
  titleContainer: {
    flexDirection: 'column', 
    justifyContent: 'center', 
    marginTop: 5, 
    paddingHorizontal: 5, 
    alignItems: 'flex-start'
  },
  title: {
    color: '#fff',
    fontSize: 25,
    fontWeight: 'bold'
  },
  relContainer: {
    gap: 1,
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center'
  }, 
  releaseDate: {
    color: colors.light.md,
    fontSize: 10,

  },
  iconContainer: {
    flexDirection: 'row',
    gap: 1,
    marginTop: 2,
    backgroundColor: colors.dark.sm,
    paddingHorizontal: 2,
    paddingVertical: 1,
    alignItems: 'center'
  }, 
  movieInfo: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginTop: 16
  },
  label: {
    color: colors.light.md,
    fontWeight: '500',
    fontSize: 10
  },
  value: {
    color: colors.light.sm,
    fontWeight: 'bold',
    fontSize: 10,
    marginTop: 2
  },
  downloadBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  downloadBadgeText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  downloadSection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  backButton: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    left: 0,
    right: 0,
    backgroundColor: colors.accent,
    borderRadius: 10,
    marginHorizontal: 5,
    paddingVertical: 3.5,
    bottom: 5,
    zIndex: 99
  }
})