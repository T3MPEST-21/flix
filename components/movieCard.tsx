import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native' 
import { Movie } from '@/interfaces/interfaces'
import React from 'react'
import { Link } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { colors } from '@/constants/constants'
import {hp, wp} from '../helpers/common'
import { isMovieDownloadable } from '@/services/simpleDownloadService'

const MovieCard = ({id, poster_path, title, vote_average, release_date}: Movie) => {
  const canDownload = isMovieDownloadable(id.toString());
  
  return (
    <Link href={`/movies/${id}`} asChild>
        <TouchableOpacity style={{width: '30%'}}>
            <View style={{position: 'relative'}}>
              <Image 
              source={{
                  uri: poster_path
                  ? `https://image.tmdb.org/t/p/w500${poster_path}`
                  : 'https://placehold.co/600x400/1a1a1a/ffffff.png'
              }}
              style={{width: '100%', height: 208, borderRadius: 10}} resizeMode='cover'/>
              
              {/* Download Indicator */}
              {canDownload && (
                <View style={styles.downloadIndicator}>
                  <Ionicons name="download" size={16} color="#4CAF50" />
                </View>
              )}
            </View>

            <Text style={{fontSize: 13, fontWeight: 'bold', marginTop: 2, color: '#fff'}}
             numberOfLines={1}
             >
                {title}
             </Text>
            <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 1}}>
                <Ionicons name='star' color='#e59534ff' size={10} />
                <Text style={{color: '#fff', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase'}}>{Math.round(vote_average)} </Text>
                {canDownload && (
                  <View style={styles.downloadBadgeSmall}>
                    <Text style={styles.downloadBadgeSmallText}>⬇️</Text>
                  </View>
                )}
            </View>

            <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                <Text style={{fontSize: 10, fontWeight: 'medium', color: colors.light.dim, marginTop: 1}}>
                     {release_date?.split('-')[0]} 
                </Text>
                {/*<Text style={{fontSize: 10, fontWeight: 'medium', color: colors.light.dim, textTransform: 'uppercase'}}> movie </Text>*/}
            </View>
        </TouchableOpacity>
    </Link>
  )
}

export default MovieCard

const styles = StyleSheet.create({
  downloadIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    padding: 4,
    zIndex: 1,
  },
  downloadBadgeSmall: {
    marginLeft: 4,
  },
  downloadBadgeSmallText: {
    fontSize: 8,
  }
})