import { StyleSheet, TextInput, View, Image, Text, TouchableOpacity, ScrollView } from 'react-native'
import { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import Bisection from './Bisection'; // Assuming you have a Bisection screen

const RootsListings = () => {

  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const navigation = useNavigation();

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: 'white'}}>
      <View style={{marginTop: 25, marginBottom: -15, paddingHorizontal: 10, 
                    backgroundColor: '#9152c3', marginEnd: 10, marginLeft: 10}}>
        <Text style={{fontSize: 24, fontStyle: 'italic', color: 'white',paddingVertical: 10, alignSelf: 'center'}}>Iterative Methods</Text>
      </View>

      <ScrollView contentContainerStyle={{paddingBottom: 20}}
                  style={{marginTop: 30}}>   
        <View style={{ marginTop: 10, backgroundColor: 'white', alignItems: 'center'}}>
          
          {/* Bisection Method */}
          <TouchableOpacity style={styles.container2} onPress={() => {navigation.navigate('Bisection')}} activeOpacity={0.9}>
            <Image
              source={require('../assets/bisection.png')} // replace with actual image
              style={styles.image}
            />
            <Text style={styles.label}>Bisection Method</Text>
          </TouchableOpacity>

          {/* False Position */}
          <TouchableOpacity style={styles.container2} onPress={() => {}} activeOpacity={0.9}>
            <Image
              source={require('../assets/false_position.png')} // replace with actual image
              style={styles.image}
            />
            <Text style={styles.label}>False Position</Text>
          </TouchableOpacity>

          {/* Secant Method */}
          <TouchableOpacity style={styles.container2} onPress={() => {}} activeOpacity={0.9}>
            <Image
              source={require('../assets/secant2.png')} // replace with actual image
              style={styles.image}
            />
            <Text style={styles.label}>Secant Method</Text>
          </TouchableOpacity>

          {/* Fixed Point Iteration */}
          <TouchableOpacity style={styles.container2} onPress={() => {}} activeOpacity={0.9}>
            <Image
              source={require('../assets/fixed_point.png')} // replace with actual image
              style={styles.image}
            />
            <Text style={styles.label}>Fixed Point Iteration</Text>
          </TouchableOpacity>

          {/* Newton Raphson */}
          <TouchableOpacity style={styles.container2} onPress={() => {navigation.navigate('NewtonRaphson')}} activeOpacity={0.9}>
            <Image
              source={require('../assets/newton_raphson.png')}
              style={styles.image}
            />
            <Text style={styles.label}>Newton Raphson</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default RootsListings

const styles = StyleSheet.create({
  searchInput: {
    fontFamily: 'regular',
    marginTop: 4,
    paddingLeft: 10,
    width: '100%',
    height: 45,
  },
  searchWrapper: {
    flexDirection: 'row',
    borderWidth: 1.5,
    marginTop: 40,
    borderColor: 'gray',
    borderRadius: 15,
    marginLeft: 10,
    marginRight: 10
  },
  container: {
    marginTop: 40,
    marginLeft: 10,
    marginBottom: -30,
    width: '95%',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'lightgrey',
    borderRadius: 10,
    elevation: 8,
    padding: 15,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 2,
      height: 2,
    },
  },
  container2: {
    alignItems: 'center',
    marginVertical: 10,
    padding: 10,
    height: 220,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    width: 350,
    alignSelf: 'center',
  },
  image: {
    width: 250,
    height: 170,
    resizeMode: 'contain',
  },
  label: {
    fontSize: 16,
    marginHorizontal: 20,
    marginTop: 8,
    fontWeight: '500',
  },
})