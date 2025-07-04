import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BisectionInputScreen = ({ navigation }) => { // Add navigation prop
  const [functionStr, setFunctionStr] = useState('');
  const [aVal, setAVal] = useState('');
  const [bVal, setBVal] = useState('');
  const [tolerance, setTolerance] = useState('');
  const [maxIter, setMaxIter] = useState('');
  const [rootsInfo, setRootsInfo] = useState([]);
  const [iterations, setIterations] = useState([]);
  const [selectedRoot, setSelectedRoot] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCalculated, setHasCalculated] = useState(false); // Add this state

  const onCalculate = async () => {
    if (!functionStr || !aVal || !bVal || !tolerance || !maxIter) {
      Alert.alert("Error", "Please fill all the fields");
      return;
    }

    setIsLoading(true);
    setIterations([]);
    setSelectedRoot(null);
    setHasCalculated(false); // Reset before calculation

    try {
      const res = await fetch('http://192.168.121.195:5000/bisection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          functionStr,
          a: parseFloat(aVal),
          b: parseFloat(bVal),
          tol: parseFloat(tolerance),
          maxIter: parseInt(maxIter)
        })
      });

      const data = await res.json();
      if (data.error) {
        Alert.alert("Error", data.error);
        setRootsInfo([]);
      } else {
        setRootsInfo(data.roots || []);
      }
      setHasCalculated(true); // Set to true after calculation attempt
    } catch (error) {
      Alert.alert("Network Error", error.message);
      setRootsInfo([]);
      setHasCalculated(true); // Set to true even on error
    } finally {
      setIsLoading(false);
    }
  };

  const onSelectRoot = async (root) => {
    setIsLoading(true);
    setSelectedRoot(root);

    try {
      const res = await fetch('http://192.168.121.195:5000/bisection-detailed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          functionStr,
          rootBounds: root.bounds,
          tol: parseFloat(tolerance),
          maxIter: parseInt(maxIter)
        })
      });

      const data = await res.json();
      if (data.error) {
        Alert.alert("Error", data.error);
        setIterations([]);
      } else {
        setIterations(data.iterations || []);
      }
    } catch (error) {
      Alert.alert("Network Error", error.message);
      setIterations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setRootsInfo([]);
    setIterations([]);
    setSelectedRoot(null);
    setHasCalculated(false); // Reset when clearing
  };

  const handleShowGraph = () => {
    if (functionStr.trim() === "") {
      Alert.alert("Input Required", "Please enter a function first.");
    } else {
      navigation.navigate("Graph", { equation: functionStr });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Bisection Method - Multiple Roots</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter function (e.g., x^3 - 6*x^2 + 11*x - 6)"
          value={functionStr}
          onChangeText={setFunctionStr}
          multiline={true}
        />
        <TextInput
          style={styles.input}
          placeholder="Lower Bound (a)"
          keyboardType="numeric"
          value={aVal}
          onChangeText={setAVal}
        />
        <TextInput
          style={styles.input}
          placeholder="Upper Bound (b)"
          keyboardType="numeric"
          value={bVal}
          onChangeText={setBVal}
        />
        <TextInput
          style={styles.input}
          placeholder="Tolerance (e.g., 0.0001)"
          keyboardType="numeric"
          value={tolerance}
          onChangeText={setTolerance}
        />
        <TextInput
          style={styles.input}
          placeholder="Max Iterations"
          keyboardType="numeric"
          value={maxIter}
          onChangeText={setMaxIter}
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.button, styles.calculateButton]} 
            onPress={onCalculate}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading && !selectedRoot ? 'Finding Roots...' : 'Find Roots'}
            </Text>
          </TouchableOpacity>

          {/* {hasCalculated && (
            <TouchableOpacity 
              style={[styles.button, styles.graphButton]}
              onPress={handleShowGraph}
            >
              <Text style={styles.buttonText}>Show Graph</Text>
            </TouchableOpacity>
          )}

          {rootsInfo.length > 0 && (
            <TouchableOpacity 
              style={[styles.button, styles.clearButton]} 
              onPress={clearResults}
            >
              <Text style={styles.buttonText}>Clear</Text>
            </TouchableOpacity>
          )} */}


          {rootsInfo.length > 0 && (
            <TouchableOpacity 
              style={[styles.button, styles.clearButton]} 
              onPress={clearResults}
            >
              <Text style={styles.buttonText}>Clear</Text>
            </TouchableOpacity>
          )}
          {/* {hasCalculated && (
            <TouchableOpacity 
              style={[styles.button, styles.graphButton]}
              onPress={handleShowGraph}
            >
              <Text style={styles.buttonText}>Show Graph</Text>
            </TouchableOpacity>
          )} */}

        </View>

        {/* Root Selection Buttons */}
        {rootsInfo.length > 0 && (
          <View style={styles.rootsSection}>
            <Text style={styles.sectionTitle}>
              Found {rootsInfo.length} root{rootsInfo.length !== 1 ? 's' : ''}:
            </Text>
            
            <View style={styles.rootButtonsContainer}>
              {rootsInfo.map((root, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.rootButton,
                    selectedRoot?.rootId === root.rootId && styles.selectedRootButton
                  ]}
                  onPress={() => onSelectRoot(root)}
                  disabled={isLoading}
                >
                  <Text style={[
                    styles.rootButtonText,
                    selectedRoot?.rootId === root.rootId && styles.selectedRootButtonText
                  ]}>
                    Root {root.rootId}
                  </Text>
                  <Text style={styles.rootDetails}>
                    ≈ {root.approximateRoot.toFixed(4)}
                  </Text>
                  <Text style={styles.rootBounds}>
                    [{root.bounds[0].toFixed(3)}, {root.bounds[1].toFixed(3)}]
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {isLoading && selectedRoot && (
              <Text style={styles.loadingText}>Loading iterations...</Text>
            )}
          </View>
        )}

        {/* Iterations Display */}
        {iterations.length > 0 && selectedRoot && (
          <View style={styles.iterationsSection}>
            <Text style={styles.sectionTitle}>
              Iterations for Root {selectedRoot.rootId}:
            </Text>
            
            {iterations.map((item, index) => (
              <View key={index} style={styles.resultBox}>
                <Text style={styles.resultText}>Iteration {item.iteration}</Text>
                <Text style={styles.iterationDetail}>
                  a: {item.a.toFixed(6)} | b: {item.b.toFixed(6)}
                </Text>
                <Text style={styles.iterationDetail}>
                  c: {item.c.toFixed(6)} | f(c): {item["f(c)"].toExponential(3)}
                </Text>
                {/* <Text style={styles.iterationDetail}>
                  Abs Error: {item.abs_error?.toExponential(3)}
                </Text>
                <Text style={styles.iterationDetail}>
                  Approx Error: {item.approx_error !== null ? item.approx_error.toExponential(3) : 'N/A'}
                </Text> */}



                <Text style={styles.iterationDetail}>
                  Absolute Error: {item.abs_error !== undefined && item.abs_error !== null ? item.abs_error.toExponential(3) : 'N/A'}
                </Text>
                <Text style={styles.iterationDetail}>
                  Approximate Error: {item.approx_error !== undefined && item.approx_error !== null ? item.approx_error.toExponential(3) : 'N/A'}
                </Text>
                <Text style={styles.iterationDetail}>
                  Absolute Relative Error: {item.abs_relative_error !== undefined && item.abs_relative_error !== null ? item.abs_relative_error.toExponential(3) : 'N/A'}
                </Text>
                <Text style={styles.iterationDetail}>
                  Percentage Relative Error: {item.percent_relative_error !== undefined && item.percent_relative_error !== null ? item.percent_relative_error.toFixed(2) + '%' : 'N/A'}
                </Text>


              </View>
            ))}
            
            <View style={styles.finalResult}>
              <Text style={styles.finalResultText}>
                Final Root: {iterations[iterations.length - 1]?.c.toFixed(8)}
              </Text>
            </View>
          </View>
        )}

        {rootsInfo.length === 0 && !isLoading && (
          <Text style={styles.noResultsText}>No results yet. Enter function and bounds to find roots.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default BisectionInputScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    minWidth: 120,
    marginVertical: 5,
  },
  calculateButton: {
    backgroundColor: '#4CAF50',
  },
  clearButton: {
    backgroundColor: '#f44336',
  },
  graphButton: {
    backgroundColor: '#59bfff',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rootsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  rootButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  rootButton: {
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    borderColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    minWidth: '48%',
    alignItems: 'center',
  },
  selectedRootButton: {
    backgroundColor: '#2196F3',
    borderColor: '#1976D2',
  },
  rootButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  selectedRootButtonText: {
    color: 'white',
  },
  rootDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  rootBounds: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    fontStyle: 'italic',
  },
  iterationsSection: {
    marginTop: 10,
  },
  resultBox: {
    backgroundColor: '#f8f9fa',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    padding: 12,
    marginBottom: 8,
    borderRadius: 6,
  },
  resultText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#333',
  },
  iterationDetail: {
    fontSize: 14,
    color: '#555',
    marginBottom: 2,
  },
  finalResult: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  finalResultText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
    textAlign: 'center',
  },
  noResultsText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
});