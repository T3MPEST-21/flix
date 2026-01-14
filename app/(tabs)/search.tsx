import { StyleSheet, Text, View, Image, FlatList, ActivityIndicator } from 'react-native'
import React, { useEffect, useState, useRef } from 'react'
import { colors } from '@/constants/constants'
import { useRouter } from 'expo-router'
import useFetch from '@/services/useFetch'
import { fetchMovies } from '@/services/api'
import MovieCard from '@/components/movieCard'
import SearchBar from '@/components/searchBar'
import { updateSearchCount } from '@/services/appwrite'


const search = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [showNoResults, setShowNoResults] = useState(false)
  const noResultsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  const {
    data: movies, 
    loading: moviesLoading, 
    error: moviesError,
    refetch: loadMovies,
    reset,
  } = useFetch(() => fetchMovies(
    {
      query: searchQuery
    }
  ), false)

  useEffect(() => {
    
    const timeoutId = setTimeout(async () => {
      if (searchQuery.trim()) {
        await loadMovies();

      } else {
        reset();
        setShowNoResults(false);
      }
    }, 700);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);


  useEffect(() => {
        if(movies?.length > 0 && movies?.[0]){
          updateSearchCount(searchQuery, movies[0]);
        }
  }, [movies])


  useEffect(() => {
    if (!searchQuery.trim() || moviesLoading || moviesError) {
      setShowNoResults(false);
      if (noResultsTimeout.current) clearTimeout(noResultsTimeout.current);
      return;
    }
    if (movies?.length === 0) {
      if (noResultsTimeout.current) clearTimeout(noResultsTimeout.current);
      noResultsTimeout.current = setTimeout(() => {
        setShowNoResults(true);
      }, 700);
    } else {
      setShowNoResults(false);
      if (noResultsTimeout.current) clearTimeout(noResultsTimeout.current);
    }
    return () => {
      if (noResultsTimeout.current) clearTimeout(noResultsTimeout.current);
    };
  }, [movies, moviesLoading, moviesError, searchQuery]);

  return (
    <View style={{flex: 1, backgroundColor: colors.primary}}>
      <Image
      source={require('../../assets/images/background.png')}  style={{width: '100%', position: 'absolute', zIndex: 0}} resizeMode='cover' />

      <FlatList data={movies} 
      renderItem={({item}) => <MovieCard {...item} />} 
      keyExtractor={(item) => item.id.toString()}
      style={{paddingHorizontal: 5}}
      numColumns={3}
      columnWrapperStyle={{
        justifyContent: 'space-between',
        gap: 16,
        marginVertical: 16
      }}
      contentContainerStyle={{
        paddingBottom: 100
      }}
      ListHeaderComponent={
        <>
          <View style={styles.container}>
            <Image source={require('../../assets/images/logo.png')} 
            style={styles.img}
            />
          </View>

          <View style={{marginVertical: 5}}>
            <SearchBar placeholder='search movies ...' 
            value={searchQuery}
            onChangeText={(text: string) => setSearchQuery(text)}
            />
            <Text></Text>
          </View>

          {moviesLoading && (
            <ActivityIndicator size={20} color={colors.dark.md} style={{marginVertical: 3}} />
          )} 
          {moviesError &&(
            <Text style={{color: colors.error, paddingHorizontal: 5, marginVertical: 3}}>Error: {moviesError.message}</Text>
          )}

          {!moviesLoading && !moviesError && searchQuery.trim() && movies?.length > 0 && (
            <Text style={{fontSize: 30, color: '#fff', fontWeight: 'bold'}}>
              Search Results for{''}
              <Text style={{color: colors.accent}}> {searchQuery} </Text>
            </Text>
          )}
        </>
      }

      ListEmptyComponent={
        !moviesLoading && !moviesError ? (
          <View style={{marginTop: 10, paddingHorizontal: 5}}>
            {searchQuery.trim() ? (
              showNoResults ? (
                <View>
                  <Text style={{color: colors.error, fontSize: 30, fontWeight: 'bold'}}>No movies found for {searchQuery}</Text>
                  <Image source={require('../../assets/images/404.png')} style={{width: '100%', height: '100%', marginTop: 20, alignSelf: 'center', }} resizeMode='cover'/>
                </View>
              ) : null
            ) : <Text style={{color: colors.light.dim}}> Search for a movie</Text>}
          </View>
        ) : null
      }
      />
    </View>
  )
}

export default search

const styles = StyleSheet.create({
  container:{
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    alignItems: 'center'
  },
  img: {
    width: 80,
    height: 60
  }
})