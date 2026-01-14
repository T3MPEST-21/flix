import { StyleSheet, Text, View, TextInput } from 'react-native'
import React from 'react'
import { colors } from '@/constants/constants'
import { Ionicons } from '@expo/vector-icons';


interface Props {
    placeholder: string;
    onPress?: () => void;
    value?: string;
    onChangeText?: (text: string) => void;
}
const SearchBar = ({onPress, placeholder, value, onChangeText}: Props) => {
  return (
    <View style={styles.view}>
      <Ionicons name='search' size={20} color={colors.accent} />
      <TextInput placeholder={placeholder}
      onChangeText={onChangeText} 
      placeholderTextColor={colors.accent}
      value={value} 
      onPress={onPress}
      style={styles.input}/>
      
    </View>
  )
}

export default SearchBar

const styles = StyleSheet.create({
    view: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.dark.md,
        paddingHorizontal: 5,
        paddingVertical: 4,
    }, 
    input:{
        flex: 1,
        marginLeft: 2,
        color: colors.light.sm
    }
})