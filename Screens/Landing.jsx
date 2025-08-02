import { StyleSheet, Text, View, TouchableOpacity, TextInput } from 'react-native'
import React from 'react'
import { useState } from 'react';
import { Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {Ionicons} from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import ToggleSwitch from 'toggle-switch-react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';

const Landing = () => {

  const navigation = useNavigation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [decimalPlaces, setDecimalPlaces] = useState(2);

  const Operations = [
    {name: 'Matrix Multiplication', route: 'Matrix_Multiply'},
    {name: 'Matrix Determinant', route: 'Matrix_Determinant'},
    {name: 'Matrix Inverse', route: 'Matrix_Inverse'},
  ]

  // All available methods in the app
  const allMethods = [
    {name: 'Find roots of an equation', route: 'RootMethodsListings'},
    {name: 'Solve system of equations', route: 'EqnsMethodsListings'},
    {name: 'Numerical differentiation', route: 'Differentiation'},
    {name: 'Numerical integration', route: 'Integration'},
    {name: 'Matrix Multiplication', route: 'Matrix_Multiply'},
    {name: 'Matrix Determinant', route: 'Matrix_Determinant'},
    {name: 'Matrix Inverse', route: 'Matrix_Inverse'},
    {name: 'Gauss Elimination', route: 'GaussElimination'},
    {name: 'Gauss Jordan', route: 'GaussJordan'},
    {name: 'Gauss Seidel', route: 'GaussSeidel'},
    {name: 'LU Decomposition', route: 'LU_decomposition'},
    {name: 'LU Decomposition with matrix inverse', route: 'LU_decomposition'},
  ];

  // Handle search text changes
  const handleSearchTextChange = (text) => {
    setSearchText(text);
    
    if (text.trim() === '') {
      setSearchResults([]);
    } else {
      const filtered = allMethods.filter(method =>
        method.name.toLowerCase().includes(text.toLowerCase())
      );
      setSearchResults(filtered);
    }
  };

  // Handle search result selection
  const handleSearchResultPress = (method) => {
    if (method.route) {
      navigation.navigate(method.route);
    } else if (method.hasDropdown) {
      setShowDropdown(true);
    }
    setSearchText('');
    setSearchResults([]);
  };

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
            onChangeText={handleSearchTextChange}
            placeholder='Search methods...'
            fontSize={20}
        />
        <TouchableOpacity>
            <Feather name='search' size={20} color={'black'}
                      style={{marginTop: 14, marginRight: 20}}/>
        </TouchableOpacity>
      </View>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <View style={[styles.searchResultsContainer, { 
          height: Math.min(searchResults.length * 95 + 25, 400) // 95 = 80 (box height) + 15 (marginTop), 25 = padding, max height 400
        }]}>
          <ScrollView 
            style={styles.searchResultsScrollView}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={searchResults.length > 4}
            contentContainerStyle={{ alignItems: 'center', paddingBottom: 10 }}
          >
            {searchResults.map((method, index) => (
              <TouchableOpacity
                key={index}
                style={styles.searchResultBox}
                onPress={() => handleSearchResultPress(method)}
                activeOpacity={0.9}
              >
                <View style={{height: 80, width: 5, backgroundColor: 'green', position: 'absolute'}}/>
                <Text style={styles.searchResultBoxText}>{method.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Only show original methods when not searching */}
      {searchText.trim() === '' && (
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 100}}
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
            <Text style={{fontSize: 22, fontFamily: 'italic', paddingHorizontal: 40, marginTop: 37}}>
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
      )}

      <View style={{position: 'absolute', marginTop: 760, backgroundColor: 'white', padding: 20, paddingBottom: 20}}>
        <View style={{paddingTop: 20, width: 365, height: 60, borderRadius: 20, backgroundColor: '#eee', marginRight: 5}}>
          <View style={{marginTop: -5, flexDirection: 'row'}}>
            <TouchableOpacity onPress={() => setShowInfo(true)}>
                <Ionicons name="information-circle" size={30} color="black" style={{marginLeft: 75}}/>
            </TouchableOpacity>

            <View style={{height: 35, width: 1, backgroundColor: 'black', marginRight: -50, marginLeft: 80}}/>

            <TouchableOpacity onPress={() => setShowSettings(true)}>
                <Ionicons name="settings" size={30} color="black" style={{marginLeft: 130}}/>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      {showInfo && (
      <Modal
        visible={showInfo}
        animationType='slide'
        transparent={true}
        onRequestClose={() => setShowInfo(false)}
      >
        <View style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(0,0,0,0.5)'
        }}>
          <View style={{
            width: 320,
            padding: 20,
            borderRadius: 15,
            backgroundColor: 'white',
            elevation: 5,
          }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>📘 About NumSolver</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              <Text style={{ fontSize: 16, marginBottom: 10 }}>
                NumSolver is a numerical methods calculator that helps you solve equations, perform matrix operations, and understand root-finding techniques used in engineering and science.
              </Text>
              <Text style={{ fontSize: 14, color: '#666' }}>
                Use the search bar or tap the boxes to explore methods like Gauss Elimination, LU Decomposition, Matrix Inverse, etc.
              </Text>
            </ScrollView>
            <View style={{flexDirection: 'row'}}>
              <TouchableOpacity
                style={{
                  marginTop: 20,
                  backgroundColor: '#59bfff',
                  paddingVertical: 10,
                  borderRadius: 10,
                  alignItems: 'center',
                  paddingHorizontal: 25
                }}
                onPress={() => {}}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16, marginTop: 3}}>Send Feedback</Text>
              </TouchableOpacity>

              <View style={{paddingHorizontal: 10}}/>

              <TouchableOpacity
                style={{
                  marginTop: 20,
                  height: 50,
                  backgroundColor: '#f44336',
                  paddingVertical: 10,
                  borderRadius: 10,
                  alignItems: 'center',
                  paddingHorizontal: 25
                }}
                onPress={() => setShowInfo(false)}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16, marginTop: 3}}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    )}

    {showSettings && (
      <Modal
        visible={showSettings}
        animationType='slide'
        transparent={true}
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(0,0,0,0.5)'
        }}>
          <View style={{
            width: 320,
            padding: 20,
            borderRadius: 15,
            backgroundColor: 'white',
            elevation: 5,
          }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>Settings</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              <View style={{ marginTop: 10, backgroundColor: 'white', alignItems: 'center'}}>
              
                <View style={styles.container2}>
                  <Ionicons name='moon' size={17} style={{marginTop: 12, marginLeft: 5}}/>
                  <Text style={[styles.label, {marginLeft: 10}]}>Dark Mode</Text>
                  <ToggleSwitch
                    isOn={isDarkMode}
                    onColor="green"
                    offColor="red"
                    size="medium"
                    style={{marginLeft: 90, marginTop: 10}}
                    onToggle={isOn => setIsDarkMode(isOn)}
                  />
                </View>

                <View style={styles.container2}>
                  <Text style={[styles.label, {marginLeft: 0}]}>Default Iterations = 50</Text>
                  <ToggleSwitch
                    isOn={isDarkMode}
                    onColor="green"
                    offColor="red"
                    size="medium"
                    style={{marginLeft: 40, marginTop: 10}}
                    onToggle={isOn => setIsDarkMode(isOn)}
                  />
                </View>

                <View style={styles.container2}>
                  <Text style={styles.label}>Default Tolerance = 1e-6</Text>
                  <ToggleSwitch
                    isOn={isDarkMode}
                    onColor="green"
                    offColor="red"
                    size="medium"
                    style={{marginLeft: 24, marginTop: 10}}
                    onToggle={isOn => setIsDarkMode(isOn)}
                  />
                </View>

                <View style={[styles.container2, {flexDirection: 'column', height: 80}]}>
                  <Text style={{ fontSize: 16, fontWeight: '500' }}>
                    Decimal Precision: {decimalPlaces}
                  </Text>

                  <Slider
                    style={{ width: '100%', height: 40}}
                    minimumValue={1}
                    maximumValue={6}
                    step={1}
                    value={decimalPlaces}
                    minimumTrackTintColor="#4CAF50"
                    maximumTrackTintColor="#ddd"
                    thumbTintColor="#4CAF50"
                    onValueChange={(value) => setDecimalPlaces(value)}
                  />
                </View>

              </View>
            </ScrollView>

            <View style={{flexDirection: 'row'}}>
              <TouchableOpacity
                style={{
                  marginTop: 20,
                  backgroundColor: '#59bfff',
                  paddingVertical: 10,
                  borderRadius: 10,
                  alignItems: 'center',
                  paddingHorizontal: 43
                }}
                onPress={() => {}}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18, marginTop: 2}}>Apply</Text>
              </TouchableOpacity>

              <View style={{paddingHorizontal: 10}}/>

              <TouchableOpacity
                style={{
                  marginTop: 20,
                  height: 50,
                  backgroundColor: '#f44336',
                  paddingVertical: 10,
                  borderRadius: 10,
                  alignItems: 'center',
                  paddingHorizontal: 35
                }}
                onPress={() => setShowSettings(false)}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18, marginTop: 2}}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    )}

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
  container2: {
    flexDirection: 'row',
    marginVertical: 10,
    padding: 10,
    height: 65,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    width: 280,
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
  searchResultsContainer: {
    marginTop: 10,
    marginHorizontal: 30,
    borderRadius: 10,
    backgroundColor: 'white',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchResultsScrollView: {
    width: '100%',
  },
  searchResultBox: {
    backgroundColor: '#f28080',
    width: 355,
    height: 80,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    marginLeft: 9,
    marginTop: 15,
    marginRight: 13,
    justifyContent: 'center',
  },
  searchResultBoxText: {
    fontSize: 20,
    fontFamily: 'italic',
    paddingHorizontal: 40,
    color: 'black',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 25
  },
  label: {
    fontSize: 16,
    // marginHorizontal: 20,
    marginTop: 10,
    fontWeight: '500',
  },
});
