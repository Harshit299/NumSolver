import { StyleSheet, Text, View, TouchableOpacity, TextInput } from 'react-native'
import React from 'react'
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {Ionicons} from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import Differentiation from './Differentiation';
import RootMethodsListings from './RootMethodsListings';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

const Landing = () => {

  const navigation = useNavigation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchText, setSearchText] = useState('');

  const Operations = [
    {name: 'Matrix Multiplication', route: 'Matrix_Multiply'},
    {name: 'Matrix Determinant', route: 'Matrix_Determinant'},
    {name: 'Matrix Inverse', route: 'Matrix_Inverse'},
  ]

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="white" style='light'  />
      <View style={styles.topBar}>
        <View style={{marginTop: 12, flexDirection: 'row'}}>
          <Text style={{fontSize: 25, marginLeft: 110, fontStyle: 'italic', color: 'green'}}>NumSolver</Text>
        </View>
      </View>

      <View style={styles.searchWrapper}>
          <TextInput
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText} // updates the search text state
              // onPress={()=>{navigation.navigate('Search')}}
              placeholder='Search...'
              fontSize={20}
          />
          <TouchableOpacity>
              <Feather name='search' size={20} color={'black'}
                        style={{marginTop: 14, marginRight: 20}}/>
          </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 20}}
                  style={{marginTop: 10, width: '100%'}}>
        <TouchableOpacity style = {styles.textBox}
                          onPress={() => navigation.navigate('RootMethodsListings')} activeOpacity={0.9}>
          <View style={{height: 110, width: 5, backgroundColor: 'green', position: 'absolute'}}/>
          <Text style={{fontSize: 23, fontFamily: 'italic', paddingHorizontal: 40, marginTop: 40}}>
              Find roots of an equation
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style = {styles.textBox}
                          onPress={() => navigation.navigate('EqnsMethodsListings')} activeOpacity={0.9}> 
          <View style={{height: 110, width: 5, backgroundColor: 'green', position: 'absolute'}}/>
          <Text style={{fontSize: 23, fontFamily: 'italic', paddingHorizontal: 40, marginTop: 40}}>
              Solve system of equations
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style = {styles.textBox}
                          onPress={() => navigation.navigate('Differentiation')} activeOpacity={0.9}> 
          <View style={{height: 110, width: 5, backgroundColor: 'green', position: 'absolute'}}/>
          <Text style={{fontSize: 23, fontFamily: 'italic', paddingHorizontal: 40, marginTop: 40}}>
              Numerical differentiation
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style = {styles.textBox}
                          onPress={() => navigation.navigate('Integration')} activeOpacity={0.9}> 
          <View style={{height: 110, width: 5, backgroundColor: 'green', position: 'absolute'}}/>
          <Text style={{fontSize: 23, fontFamily: 'italic', paddingHorizontal: 40, marginTop: 40}}>
              Numerical integration
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.textBox, {borderBottomRightRadius: 0}]}
                          onPress={() => {}} activeOpacity={0.9}> 
          <View style={{height: 110, width: 5, backgroundColor: 'green', position: 'absolute'}}/>
          <View style={{flexDirection: 'row'}}>
            <Text style={{fontSize: 23, fontFamily: 'italic', paddingHorizontal: 40, marginTop: 40}}>
                Matrix operations
            </Text>
            <TouchableOpacity onPress={() => setShowDropdown(!showDropdown)} style={{flexDirection: 'row',  marginLeft: 20, paddingTop: 44}}>
                <Ionicons name={showDropdown ? "chevron-up" : "chevron-down"} size={25} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {/* Move dropdown right after button - no absolute position */}
        {showDropdown && (
          <View style={styles.dropdownContainer}>
            <ScrollView 
                style={styles.dropdownScrollView} 
                nestedScrollEnabled={true}
                showsVerticalScrollIndicator={true}
            >
              <View>
                {Operations.map((item) => (
                  <TouchableOpacity 
                    key={item.name}
                    onPress={() => navigation.navigate(item.route)}
                    style={styles.countryItem}
                  >
                    <Text style={{padding: 8}}>{item.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}


      </ScrollView>

      <View style={{paddingTop: 15}}>
        <View style={{paddingTop: 20, width: 360, height: 60, borderRadius: 20, backgroundColor: '#eee'}}>
          <View style={{marginTop: -5, flexDirection: 'row'}}>
            {/* <Text style={{fontSize: 25, marginRight: 150, fontStyle: 'italic', color: 'green'}}>NumSolve</Text> */}
            <TouchableOpacity>
                <Ionicons name="information-circle" size={30} color="black" style={{marginLeft: 80}}/>
            </TouchableOpacity>

            <View style={{height: 35, width: 1, backgroundColor: 'black', marginRight: -60, marginLeft: 70}}/>

            <TouchableOpacity>
                <Ionicons name="settings" size={30} color="black" style={{marginLeft: 130}}/>
            </TouchableOpacity>
          </View>
        </View>
      </View>

    </SafeAreaView>
  )
}

export default Landing

const styles = StyleSheet.create({
  container: {
    marginTop: -20,
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
  },
  textBox: {
    backgroundColor: '#f28080', 
    width: 355,
    height: 110, 
    borderTopRightRadius: 10, 
    borderBottomRightRadius: 10, 
    marginLeft: 9, 
    marginTop: 30,
    marginRight: 13,
  },
  searchWrapper: {
    flexDirection: 'row',
    borderWidth: 1.5,
    marginTop: 30,
    borderColor: 'gray',
    borderRadius: 15,
    marginLeft: 30,
    marginRight: 30
  },
  searchInput: {
    fontFamily: 'regular',
    marginTop: 4,
    paddingLeft: 10,
    width: '100%',
    height: 45,
  },
  topBar: {
    flexDirection: 'row',
    marginTop: 50,
    paddingHorizontal: 10,
    backgroundColor: 'white',
    height: 60,
    width: 360,
    borderBottomWidth: 2,
    elevation: 10,
    borderBottomColor: '#eee',
  },
  dropdownContainer: {
    marginTop: 0,
    marginRight: 12.5,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    width: 355,
    maxHeight: 135,
    backgroundColor: 'white',
  },
  dropdownScrollView: {
    width: '100%',
    height: '100%',
  },
  countryItem: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
    paddingVertical: 4,
  },
})