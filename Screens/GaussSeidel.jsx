import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GaussElimination = ({ navigation }) => {
  const [matrixSize, setMatrixSize] = useState('');
  const [matrixA, setMatrixA] = useState([]);
  const [vectorB, setVectorB] = useState([]);
  const [initialGuess, setInitialGuess] = useState([]); // Added initial guess
  const [tolerance, setTolerance] = useState('1e-6');
  const [maxIterations, setMaxIterations] = useState('100'); // Added max iterations
  const [solution, setSolution] = useState([]);
  const [steps, setSteps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCalculated, setHasCalculated] = useState(false);
  const [matrixInitialized, setMatrixInitialized] = useState(false);

  const initializeMatrix = () => {
    const n = parseInt(matrixSize);

    if (!n || n <= 0 || n > 10) {
      Alert.alert("Error", "Please enter a valid matrix size (1-10)");
      return;
    }

    // Initialize matrix A with empty strings
    const newMatrixA = Array(n).fill().map(() => Array(n).fill(''));
    // Initialize vector b with empty strings
    const newVectorB = Array(n).fill('');
    // Initialize initial guess with zeros
    const newInitialGuess = Array(n).fill('0');
    
    setMatrixA(newMatrixA);
    setVectorB(newVectorB);
    setInitialGuess(newInitialGuess);
    setMatrixInitialized(true);
    setSolution([]);
    setSteps([]);
    setHasCalculated(false);
  };

  const updateMatrixValue = (row, col, value) => {
    const newMatrix = [...matrixA];
    newMatrix[row][col] = value;
    setMatrixA(newMatrix);
  };

  const updateVectorValue = (index, value) => {
    const newVector = [...vectorB];
    newVector[index] = value;
    setVectorB(newVector);
  };

  const updateInitialGuessValue = (index, value) => {
    const newGuess = [...initialGuess];
    newGuess[index] = value;
    setInitialGuess(newGuess);
  };

  const validateInputs = () => {
    const n = parseInt(matrixSize);
    
    // Check if all matrix values are filled and numeric
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (!matrixA[i][j] || isNaN(parseFloat(matrixA[i][j]))) {
          Alert.alert("Error", `Please fill all matrix values with valid numbers. Missing: Row ${i+1}, Col ${j+1}`);
          return false;
        }
      }
    }

    // Check if all vector values are filled and numeric
    for (let i = 0; i < n; i++) {
      if (!vectorB[i] || isNaN(parseFloat(vectorB[i]))) {
        Alert.alert("Error", `Please fill all vector values with valid numbers. Missing: b${i+1}`);
        return false;
      }
    }

    // Check if all initial guess values are filled and numeric
    for (let i = 0; i < n; i++) {
      if (!initialGuess[i] || isNaN(parseFloat(initialGuess[i]))) {
        Alert.alert("Error", `Please fill all initial guess values with valid numbers. Missing: x${i+1}_0`);
        return false;
      }
    }

    if (!tolerance || isNaN(parseFloat(tolerance)) || parseFloat(tolerance) <= 0) {
      Alert.alert("Error", "Please enter a valid positive tolerance value");
      return false;
    }

    if (!maxIterations || isNaN(parseInt(maxIterations)) || parseInt(maxIterations) <= 0) {
      Alert.alert("Error", "Please enter a valid positive number for maximum iterations");
      return false;
    }

    return true;
  };

  const onSolve = async () => {
    if (!validateInputs()) return;

    setIsLoading(true);
    setSolution([]);
    setSteps([]);
    setHasCalculated(false);

    try {
      // Convert string inputs to numbers
      const numericMatrixA = matrixA.map(row => row.map(val => parseFloat(val)));
      const numericVectorB = vectorB.map(val => parseFloat(val));
      const numericInitialGuess = initialGuess.map(val => parseFloat(val));

      const res = await fetch('http://192.168.121.195:5000/gauss-seidel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matrixA: numericMatrixA,
          vectorB: numericVectorB,
          initialGuess: numericInitialGuess, // Added initial guess
          tolerance: parseFloat(tolerance),
          maxIterations: parseInt(maxIterations) // Added max iterations
        })
      });

      const data = await res.json();
      if (data.error) {
        Alert.alert("Error", data.error);
        setSolution([]);
        setSteps([]);
      } else {
        setSolution(data.solution || []);
        setSteps(data.steps || []);
      }
      setHasCalculated(true);
    } 
    
    catch (error) {
      Alert.alert("Network Error", error.message);
      setSolution([]);
      setSteps([]);
      setHasCalculated(true);
    } 
    
    finally {
      setIsLoading(false);
    }
  };

  const clearAll = () => {
    setMatrixSize('');
    setMatrixA([]);
    setVectorB([]);
    setInitialGuess([]);
    setTolerance('1e-6');
    setMaxIterations('100');
    setSolution([]);
    setSteps([]);
    setHasCalculated(false);
    setMatrixInitialized(false);
  };

  const renderMatrix = () => {
    if (!matrixInitialized) return null;

    const n = parseInt(matrixSize);
    return (
      <View style={styles.matrixContainer}>
        <Text style={styles.sectionTitle}>Coefficient Matrix A and Vector b:</Text>
        
        {Array(n).fill().map((_, i) => (
          <View key={i} style={styles.matrixRow}>
            <Text style={styles.rowLabel}>Row {i+1}:</Text>
            <View style={styles.matrixRowInputs}>
              {Array(n).fill().map((_, j) => (
                <TextInput
                  key={j}
                  style={styles.matrixInput}
                  placeholder={`a${i+1}${j+1}`}
                  value={matrixA[i] ? matrixA[i][j] : ''}
                  onChangeText={(value) => updateMatrixValue(i, j, value)}
                  keyboardType="numeric"
                />
              ))}
              <Text style={styles.equalSign}>=</Text>
              <TextInput
                style={styles.vectorInput}
                placeholder={`b${i+1}`}
                value={vectorB[i] || ''}
                onChangeText={(value) => updateVectorValue(i, value)}
                keyboardType="numeric"
              />
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderInitialGuess = () => {
    if (!matrixInitialized) return null;

    const n = parseInt(matrixSize);
    return (
      <View style={styles.initialGuessContainer}>
        <Text style={styles.sectionTitle}>Initial Guess Values:</Text>
        <View style={styles.initialGuessRow}>
          {Array(n).fill().map((_, i) => (
            <View key={i} style={styles.initialGuessItem}>
              <Text style={styles.initialGuessLabel}>x{i+1}_0:</Text>
              <TextInput
                style={styles.initialGuessInput}
                placeholder="0"
                value={initialGuess[i] || ''}
                onChangeText={(value) => updateInitialGuessValue(i, value)}
                keyboardType="numeric"
              />
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderSteps = () => {
    if (steps.length === 0) return null;

    return (
      <View style={styles.stepsContainer}>
        <Text style={styles.sectionTitle}>Solution Steps:</Text>
        
        {steps.map((step, index) => (
          <View key={index} style={styles.stepBox}>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepDescription}>{step.description}</Text>
            
            {step.matrix && (
              <View style={styles.matrixDisplay}>
                {step.matrix.map((row, rowIndex) => (
                  <View key={rowIndex} style={styles.matrixDisplayRow}>
                    <Text style={styles.matrixDisplayText}>
                      {Array.isArray(row) ? row.join('  ') : row}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderSolution = () => {
    if (solution.length === 0) return null;

    return (
      <View style={styles.solutionContainer}>
        <Text style={styles.sectionTitle}>Final Solution:</Text>
        {solution.map((value, index) => (
          <View key={index} style={styles.solutionItem}>
            <Text style={styles.solutionText}>
              x{index + 1} = {typeof value === 'number' ? value.toFixed(6) : value}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Gauss Seidel Method</Text>

        <View style={styles.inputSection}>
          <TextInput
            style={styles.input}
            placeholder="Matrix Size (n x n, max 10)"
            value={matrixSize}
            onChangeText={setMatrixSize}
            keyboardType="numeric"
          />
          
          {!matrixInitialized && (
            <TouchableOpacity 
              style={[styles.button, styles.initButton]} 
              onPress={initializeMatrix}
            >
              <Text style={styles.buttonText}>Initialize Matrix</Text>
            </TouchableOpacity>
          )}
        </View>

        {renderMatrix()}
        {renderInitialGuess()}

        {matrixInitialized && (
          <View style={styles.parametersSection}>
            <TextInput
              style={styles.input}
              placeholder="Tolerance (e.g., 1e-6)"
              value={tolerance}
              onChangeText={setTolerance}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Maximum Iterations (e.g., 100)"
              value={maxIterations}
              onChangeText={setMaxIterations}
              keyboardType="numeric"
            />
          </View>
        )}

        {matrixInitialized && (
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.button, styles.solveButton]} 
              onPress={onSolve}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? 'Solving...' : 'Solve System'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.clearButton]} 
              onPress={clearAll}
            >
              <Text style={styles.buttonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        )}

        {renderSolution()}
        {renderSteps()}

        {hasCalculated && solution.length === 0 && (
          <Text style={styles.noResultsText}>
            No solution found. Check your input matrix for errors.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default GaussElimination;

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
  inputSection: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fafafa',
    marginBottom: 10,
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
  initButton: {
    backgroundColor: '#2196F3',
    marginBottom: 10,
  },
  solveButton: {
    backgroundColor: '#4CAF50',
  },
  clearButton: {
    backgroundColor: '#f44336',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  matrixContainer: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  matrixRow: {
    marginBottom: 12,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
    marginBottom: 5,
  },
  matrixRowInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  matrixInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 8,
    borderRadius: 4,
    width: 60,
    textAlign: 'center',
    fontSize: 14,
    backgroundColor: 'white',
    marginRight: 5,
    marginBottom: 5,
  },
  vectorInput: {
    borderWidth: 1,
    borderColor: '#4CAF50',
    padding: 8,
    borderRadius: 4,
    width: 60,
    textAlign: 'center',
    fontSize: 14,
    backgroundColor: '#e8f5e8',
    marginLeft: 5,
  },
  equalSign: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 5,
  },
  initialGuessContainer: {
    backgroundColor: '#fff3cd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  initialGuessRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  initialGuessItem: {
    alignItems: 'center',
    marginBottom: 10,
    minWidth: 80,
  },
  initialGuessLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 5,
  },
  initialGuessInput: {
    borderWidth: 1,
    borderColor: '#ffc107',
    padding: 8,
    borderRadius: 4,
    width: 70,
    textAlign: 'center',
    fontSize: 14,
    backgroundColor: 'white',
  },
  parametersSection: {
    marginBottom: 20,
  },
  stepsContainer: {
    marginTop: 20,
  },
  stepBox: {
    backgroundColor: '#f0f7ff',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    padding: 15,
    marginBottom: 12,
    borderRadius: 6,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
  },
  matrixDisplay: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  matrixDisplayRow: {
    marginBottom: 4,
  },
  matrixDisplayText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
  },
  solutionContainer: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  solutionItem: {
    marginBottom: 8,
  },
  solutionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    textAlign: 'center',
  },
  noResultsText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#f44336',
    fontStyle: 'italic',
  },
});