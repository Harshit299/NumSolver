import { StyleSheet, TextInput, View, Image, Text, TouchableOpacity, ScrollView } from 'react-native'
import { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons';
import {useNavigation} from '@react-navigation/native';
import GaussElimination from './GaussElimination'

const RootsListings = () => {

  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const navigation = useNavigation();

  return (
    <SafeAreaView style={{flex: 1}}>
      <View style={{marginTop: 25, paddingHorizontal: 10, 
                    backgroundColor: '#9152c3', marginEnd: 10, marginLeft: 10}}>
        <Text style={{fontSize: 24, fontStyle: 'italic', color: 'white',paddingVertical: 10, alignSelf: 'center'}}>Solve system of equations</Text>
      </View>

      <View style={{ marginTop: 10, backgroundColor: 'white', alignItems: 'center'}}>
        {/* Gauss elimination
        <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('GaussElimination')} activeOpacity={0.9}>
          <Image
            source={require('../assets/newton_raphson.png')}
            style={styles.image}
          />
          <Text style={styles.label}>Gauss Elimination</Text>
        </TouchableOpacity> */}

        {/* gauss jordan
        <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('GaussJordan')} activeOpacity={0.9}>
          <Image
            source={require('../assets/false_position.png')} // replace with actual image
            style={styles.image}
          />
          <Text style={styles.label}>Gauss Jordan</Text>
        </TouchableOpacity> */}

        {/* gauss seidel
        <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('GaussSeidel')} activeOpacity={0.9}>
          <Image
            source={require('../assets/secant2.png')} // replace with actual image
            style={styles.image}
          />
          <Text style={styles.label}>Gauss Seidel</Text>
        </TouchableOpacity> */}

        {/* LU decomposition
        <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('LU_decomposition')} activeOpacity={0.9}>
          <Image
            source={require('../assets/fixed_point.png')} // replace with actual image
            style={styles.image}
          />
          <Text style={styles.label}>LU decomposition</Text>
        </TouchableOpacity>

        {/* LU decomposition find inverse matrix */}
        {/* <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('LU_decomposition')} activeOpacity={0.9}>
          <Image
            source={require('../assets/fixed_point.png')} // replace with actual image
            style={styles.image}
          />
          <Text style={styles.label}>LU decomposition (find inverse matrix)</Text>
        </TouchableOpacity> */} 

        <View style={{flexDirection: 'row'}}>
          <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('GaussElimination')} activeOpacity={0.9}>
            <Text style={styles.label}>Gauss Elimination</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('GaussJordan')} activeOpacity={0.9}>
            <Text style={[styles.label, {marginLeft: 47}]}>Gauss Jordan</Text>
          </TouchableOpacity>
        </View>

        <View style={{flexDirection: 'row'}}>
          <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('GaussSeidel')} activeOpacity={0.9}>
            <Text style={[styles.label, {marginLeft: 0, marginTop: 70}]}>Gauss Seidel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.container2} onPress={() => navigation.navigate('LU_decomposition')} activeOpacity={0.9}>
            <Text style={[styles.label, {marginLeft: 0, fontSize: 25, marginBottom: -5}]}>LU</Text>
            <Text style={[styles.label, {marginLeft: 10, fontSize: 22, marginTop: 10}]}>Decomposition</Text>
          </TouchableOpacity>
        </View>

        <View>
          <TouchableOpacity style={[styles.container2, {width: 360, height: 140}]} onPress={() => navigation.navigate('GaussJordan')} activeOpacity={0.9}>
            <Text style={{fontSize: 26, paddingTop: 20}}>LU Decomposition</Text>
            <Text style={{fontSize: 26, paddingTop: 10}}>(Find matrix inverse)</Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  )
}

export default RootsListings

const styles = StyleSheet.create({
  container2: {
    alignItems: 'center',
    marginVertical: 10,
    marginHorizontal: 10,
    height: 180,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    width: 170,
    alignSelf: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 2,
      height: 2,
    },
  },
  label: {
    fontSize: 25,
    // marginHorizontal: 10,
    marginLeft: 20,
    marginTop: 45,
    fontWeight: '500',
  },
})