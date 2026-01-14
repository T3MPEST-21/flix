import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'
import { TrendingCardProps } from '@/interfaces/interfaces'
import { colors } from '@/constants/constants'

const TrendingCard = ({movie: {movie_id, title, poster_url}, index}: TrendingCardProps) => {
  return (
    <Link href={`/movies/${movie_id}`} asChild>
        <TouchableOpacity style={{width: 125, position: 'relative', paddingLeft: 5}}>
            <Image source={{uri: poster_url}} 
            style={{width: '100%', height: 208, borderRadius: 10 }}
            resizeMode='cover'/>

            <View style={{position: 'absolute', marginBottom: 9, marginLeft: -3.5, paddingHorizontal: 2, paddingVertical: 1, borderRadius: 10, bottom: 0}}>
                <Text style={{fontWeight: 'bold', color: '#dfdcdcff', fontSize: 50}}>{index + 1}</Text>
            </View>

            <Text style={{fontSize: 10, color: colors.light.md, fontWeight: 'bold', marginTop: 2, }} numberOfLines={2}>{title}</Text>
        </TouchableOpacity>
    </Link>
  )
}

export default TrendingCard

const styles = StyleSheet.create({})