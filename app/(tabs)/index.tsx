import { StyleSheet, Text, View, Image, ScrollView, ActivityIndicator, FlatList } from 'react-native'
import React from 'react'
import { colors } from '@/constants/constants'
import SearchBar from '@/components/searchBar'
import { useRouter } from 'expo-router'
import useFetch from '@/services/useFetch'
import { fetchMovies } from '@/services/api'
import MovieCard from '@/components/movieCard'
import { getTrendingMovies } from '@/services/appwrite'
import TrendingCard from '@/components/TrendingCard'

const index = () => {
  const router = useRouter();

  const {
    data: trendingMovies,
    loading: trendingLoading,
    error: trendingError
  } = useFetch(getTrendingMovies)

  const {
    data: movies, 
    loading: movieaLoading, 
    error: moviesError
  } = useFetch(() => fetchMovies(
    {
      query: ''
    }
  ))

  return (
    <View style={{flex: 1, backgroundColor: colors.primary}}>
      <Image
        source={require("../../assets/images/background.png")}
        style={styles.bg}
        resizeMode="cover"
      />

      <ScrollView style={styles.scroleView} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{minHeight: "100%", paddingBottom: 10}}> 
      <Image
        source={require("../../assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      {movieaLoading || trendingLoading ? (
        <ActivityIndicator
        size='large'
        color='#0000ff'
        style={{marginTop: 10, alignSelf: 'center'}} />
        
      ) : moviesError || trendingError ? (
        <Text style={{color: colors.error}}>Error message: { moviesError?.message || trendingError?.message }</Text>
      ) : (
        <View style={{flex: 1, marginTop: 5}}>
          <SearchBar onPress={() => {router.push('/search')}} placeholder="search for a movie" />

            {trendingMovies && (
              <View style={{marginTop: 10}}>
                <Text style={{fontSize: 25, color: '#fff', fontWeight: 'bold', marginBottom: 3}}></Text>
              </View> 
            )}
            <>

              <FlatList data={trendingMovies}
                renderItem={({item, index}) => (<TrendingCard movie={item} index={index} />)}
                keyExtractor={(item, index) => `trending-${item.movie_id}-${index}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{width: 10}} />}
                style={{marginBottom: 4, marginTop: 3}}
                />

                {/* latest movies */}

                <Text>Latest Movies</Text>

              <FlatList 
                data={movies}
                renderItem={({ item }) => (
                  <MovieCard 
                  {...item}
                  />
                )}
                keyExtractor={(item, index) => `movie-${item.id}-${index}`}
                numColumns={3}
                columnWrapperStyle={{
                  justifyContent: 'flex-start',
                  gap: 20,
                  paddingRight: 5,
                  marginBottom:10
                }}
                style={{marginTop: 2, paddingBottom: 32}}
                scrollEnabled={false}
              />
            </>
        </View>
      )}

      


      </ScrollView>
    </View>
  )
}

export default index

const styles = StyleSheet.create({
  bg: {
    width: "100%", 
    position: 'absolute', 
    alignSelf: 'center', 
    zIndex: 0
  },
  scroleView: {
    flex: 1,
    paddingHorizontal: 5,
  }, 
  logo: {
    width: '14%',
    height: 100,
    marginTop: 20,
    marginBottom: 5,
    marginHorizontal: 'auto'
    
  },
  latestMovies: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 5,
    marginBottom: 3,
  }

})