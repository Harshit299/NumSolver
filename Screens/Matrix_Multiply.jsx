// import React, { useState } from 'react';
// import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const MatrixMultiplication = () => {
//   const [rowsA, setRowsA] = useState('');
//   const [colsA, setColsA] = useState('');
//   const [rowsB, setRowsB] = useState('');
//   const [colsB, setColsB] = useState('');
//   const [MatrixA, setMatrixA] = useState([]);
//   const [MatrixB, setMatrixB] = useState([]);
//   const [result, setResult] = useState([]);
//   const [operationType, setOperationType] = useState('AxB');
//   const [matrixInitialized, setMatrixInitialized] = useState(false);

//   const initializeMatrices = () => {
//     const rA = parseInt(rowsA);
//     const cA = parseInt(colsA);
//     const rB = parseInt(rowsB);
//     const cB = parseInt(colsB);

//     if (!rA || !cA || !rB || !cB || rA > 10 || cA > 10 || rB > 10 || cB > 10) {
//       Alert.alert("Error", "Please enter valid matrix dimensions (max 10).");
//       return;
//     }

//     // Validate dimensions for multiplication
//     if (operationType === 'AxB' && cA !== rB) {
//       Alert.alert("Error", "Columns of A must match rows of B for A × B.");
//       return;
//     }
//     if (operationType === 'BxA' && cB !== rA) {
//       Alert.alert("Error", "Columns of B must match rows of A for B × A.");
//       return;
//     }

//     setMatrixA(Array(rA).fill().map(() => Array(cA).fill('')));
//     setMatrixB(Array(rB).fill().map(() => Array(cB).fill('')));
//     setMatrixInitialized(true);
//     setResult([]);
//   };

//   const updateMatrix = (matrix, row, col, value, isA) => {
//     const newMatrix = [...matrix];
//     newMatrix[row][col] = value;
//     isA ? setMatrixA(newMatrix) : setMatrixB(newMatrix);
//   };

//   const solveMultiplication = async () => {
//     try {
//       const numericA = MatrixA.map(row => row.map(Number));
//       const numericB = MatrixB.map(row => row.map(Number));

//       const response = await fetch('http://192.168.248.195:5000/matrix-multiply', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           matrixA: operationType === 'AxB' ? numericA : numericB,
//           matrixB: operationType === 'AxB' ? numericB : numericA,
//         }),
//       });

//       const data = await response.json();
//       if (data.error) {
//         Alert.alert("Error", data.error);
//         return;
//       }

//       setResult(data.result);
//     } catch (error) {
//       Alert.alert("Network Error", error.message);
//     }
//   };

//   const renderMatrixInputs = (matrix, setFunc, name, isA) => (
//     <ScrollView>
//       <Text style={styles.sectionTitle}>{name}</Text>
//       {matrix.map((row, i) => (
//         <View key={i} style={styles.row}>
//           {row.map((val, j) => (
//             <TextInput
//               key={j}
//               style={styles.inputCell}
//               value={val}
//               onChangeText={(text) => updateMatrix(matrix, i, j, text, isA)}
//               keyboardType="numeric"
//               placeholder={`${name}${i+1}${j+1}`}
//             />
//           ))}
//         </View>
//       ))}
//     </ScrollView>
//   );


//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
//       <ScrollView contentContainerStyle={styles.container}>
//         <Text style={styles.title}>Matrix Multiplication</Text>

//         <Text style={styles.label}>Choose Order:</Text>
//         <View style={styles.row}>
//           <TouchableOpacity
//             style={[styles.toggleButton, operationType === 'AxB' && styles.activeToggle]}
//             onPress={() => setOperationType('AxB')}>
//             <Text>A × B</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={[styles.toggleButton, operationType === 'BxA' && styles.activeToggle]}
//             onPress={() => setOperationType('BxA')}>
//             <Text>B × A</Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.inputBlock}>
//           <TextInput placeholder="Rows of A" style={styles.input} value={rowsA} onChangeText={setRowsA} keyboardType="numeric" />
//           <TextInput placeholder="Cols of A" style={styles.input} value={colsA} onChangeText={setColsA} keyboardType="numeric" />
//           <TextInput placeholder="Rows of B" style={styles.input} value={rowsB} onChangeText={setRowsB} keyboardType="numeric" />
//           <TextInput placeholder="Cols of B" style={styles.input} value={colsB} onChangeText={setColsB} keyboardType="numeric" />
//         </View>

//         <TouchableOpacity style={styles.initButton} onPress={initializeMatrices}>
//           <Text style={styles.buttonText}>Initialize Matrices</Text>
//         </TouchableOpacity>

//         {matrixInitialized && (
//           <>
//             {renderMatrixInputs(MatrixA, setMatrixA, 'A', true)}
//             {renderMatrixInputs(MatrixB, setMatrixB, 'B', false)}

//             <TouchableOpacity style={styles.solveButton} onPress={solveMultiplication}>
//               <Text style={styles.buttonText}>Multiply</Text>
//             </TouchableOpacity>
//           </>
//         )}

//         {result.length > 0 && (
//           <View style={{ marginTop: 20 }}>
//             <Text style={styles.sectionTitle}>Resultant Matrix:</Text>
//             {result.map((row, i) => (
//               <View key={i} style={styles.row}>
//                 {row.map((val, j) => (
//                   <Text key={j} style={styles.resultCell}>{val.toFixed(2)}</Text>
//                 ))}
//               </View>
//             ))}
//           </View>
//         )}
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// export default MatrixMultiplication;

// const styles = StyleSheet.create({
//   container: {
//     padding: 20,
//     alignItems: 'center',
//     paddingBottom: 220
//   },
//   title: {
//     fontSize: 22,
//     marginBottom: 20,
//     fontWeight: 'bold'
//   },
//   label: {
//     marginTop: 10,
//     fontSize: 16
//   },
//   inputBlock: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'center',
//     marginVertical: 10,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: '#ccc',
//     padding: 8,
//     margin: 5,
//     width: 130,
//     borderRadius: 5
//   },
//   inputCell: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     margin: 2,
//     padding: 6,
//     minWidth: 50,
//     textAlign: 'center',
//   },
//   resultCell: {
//     borderWidth: 1,
//     padding: 6,
//     minWidth: 55,
//     textAlign: 'center',
//     backgroundColor: '#e0ffe0',
//     borderColor: '#aaa',
//   },
//   row: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     marginBottom: 5,
//   },
//   sectionTitle: {
//     fontWeight: 'bold',
//     fontSize: 18,
//     marginVertical: 10,
//     textAlign: 'center'
//   },
//   buttonText: {
//     color: 'white',
//     fontWeight: '600',
//   },
//   solveButton: {
//     marginTop: 10,
//     backgroundColor: 'green',
//     padding: 10,
//     borderRadius: 8,
//   },
//   initButton: {
//     marginTop: 10,
//     backgroundColor: '#4444aa',
//     padding: 10,
//     borderRadius: 8,
//   },
//   toggleButton: {
//     borderWidth: 1,
//     borderColor: 'black',
//     padding: 8,
//     marginHorizontal: 5,
//     borderRadius: 5,
//     backgroundColor: '#eee',
//   },
//   activeToggle: {
//     backgroundColor: '#87cefa',
//   },
// });










































import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const MatrixMultiplication = () => {
  const [rowsA, setRowsA] = useState('');
  const [colsA, setColsA] = useState('');
  const [rowsB, setRowsB] = useState('');
  const [colsB, setColsB] = useState('');
  const [MatrixA, setMatrixA] = useState([]);
  const [MatrixB, setMatrixB] = useState([]);
  const [result, setResult] = useState([]);
  const [operationType, setOperationType] = useState('AxB');
  const [matrixInitialized, setMatrixInitialized] = useState(false);

  const initializeMatrices = () => {
    const rA = parseInt(rowsA);
    const cA = parseInt(colsA);
    const rB = parseInt(rowsB);
    const cB = parseInt(colsB);

    if (!rA || !cA || !rB || !cB || rA > 10 || cA > 10 || rB > 10 || cB > 10) {
      Alert.alert("Error", "Please enter valid matrix dimensions (max 10).");
      return;
    }

    if (rB != cA){
        Alert.alert("Error", "Columns of Matrix A must match rows of Matrix B for multiplication.");
        return;
    }

    setMatrixA(Array(rA).fill().map(() => Array(cA).fill('')));
    setMatrixB(Array(rB).fill().map(() => Array(cB).fill('')));
    setMatrixInitialized(true);
    setResult([]);
  };

  const updateMatrix = (matrix, row, col, value, isA) => {
    const newMatrix = [...matrix];
    newMatrix[row][col] = value;
    isA ? setMatrixA(newMatrix) : setMatrixB(newMatrix);
  };

  const solveMultiplication = async () => {
    try {
      const numericA = MatrixA.map(row => row.map(Number));
      const numericB = MatrixB.map(row => row.map(Number));

      const response = await fetch('http://192.168.121.195:5000/matrix-multiply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matrixA: operationType === 'AxB' ? numericA : numericB,
          matrixB: operationType === 'AxB' ? numericB : numericA,
        }),
      });

      const data = await response.json();
      if (data.error) {
        Alert.alert("Error", data.error);
        return;
      }

      setResult(data.result);
    } catch (error) {
      Alert.alert("Network Error", error.message);
    }
  };

  const renderMatrixInputs = (matrix, setFunc, name, isA) => (
    <View style={styles.matrixContainer}>
      <Text style={styles.matrixTitle}>Matrix {name}</Text>
      <View style={styles.matrixWrapper}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.matrixScrollContent}
        >
          <View style={styles.matrixGrid}>
            {matrix.map((row, i) => (
              <View key={i} style={styles.matrixRow}>
                {row.map((val, j) => (
                  <TextInput
                    key={j}
                    style={styles.matrixCell}
                    value={val}
                    onChangeText={(text) => updateMatrix(matrix, i, j, text, isA)}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );

  const renderResultMatrix = () => (
    <View style={styles.resultContainer}>
      <Text style={styles.resultTitle}>Result Matrix</Text>
      <View style={styles.matrixWrapper}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.matrixScrollContent}
        >
          <View style={styles.resultGrid}>
            {result.map((row, i) => (
              <View key={i} style={styles.matrixRow}>
                {row.map((val, j) => (
                  <View key={j} style={styles.resultCell}>
                    <Text style={styles.resultCellText}>{val.toFixed(2)}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <KeyboardAwareScrollView contentContainerStyle={styles.container}
                                 showsVerticalScrollIndicator={false}
                                 extraScrollHeight={230}
                                 enableOnAndroid={true}
                                 keyboardShouldPersistTaps="handled">
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Matrix Multiplication</Text>
                <Text style={styles.subtitle}>Solve matrix operations with ease</Text>
            </View>

            {/* Dimension Input */}
            <View style={styles.dimensionSection}>
            <Text style={styles.sectionLabel}>Matrix Dimensions:</Text>
            <View style={styles.dimensionGrid}>
                <View style={styles.dimensionColumn}>
                <Text style={styles.dimensionHeader}>Matrix A</Text>
                <TextInput 
                    style={styles.dimensionInput} 
                    value={rowsA} 
                    onChangeText={setRowsA} 
                    keyboardType="numeric"
                    placeholder="Rows"
                    placeholderTextColor="#94A3B8"
                />
                <TextInput 
                    style={styles.dimensionInput} 
                    value={colsA} 
                    onChangeText={setColsA} 
                    keyboardType="numeric"
                    placeholder="Cols"
                    placeholderTextColor="#94A3B8"
                />
                </View>
                <View style={styles.dimensionColumn}>
                <Text style={styles.dimensionHeader}>Matrix B</Text>
                <TextInput 
                    style={styles.dimensionInput} 
                    value={rowsB} 
                    onChangeText={setRowsB} 
                    keyboardType="numeric"
                    placeholder="Rows"
                    placeholderTextColor="#94A3B8"
                />
                <TextInput 
                    style={styles.dimensionInput} 
                    value={colsB} 
                    onChangeText={setColsB} 
                    keyboardType="numeric"
                    placeholder="Cols"
                    placeholderTextColor="#94A3B8"
                />
                </View>
            </View>
            </View>

            {/* Initialize Button */}
            {/* <TouchableOpacity style={styles.initButton} onPress={initializeMatrices}>
            <LinearGradient
                colors={['#4facfe', '#00f2fe']}
                style={styles.gradientButton}
            >
                <Text style={styles.buttonText}>Initialize Matrices</Text>
            </LinearGradient>
            </TouchableOpacity> */}

            <TouchableOpacity
            style={styles.initButton}
            onPress={initializeMatrices}>
                <Text style={styles.buttonText}>Initialize Matrices</Text>
            </TouchableOpacity>

            {/* Matrix Input Fields */}
            {matrixInitialized && (
            <View style={styles.matricesSection}>
                {renderMatrixInputs(MatrixA, setMatrixA, 'A', true)}
                {renderMatrixInputs(MatrixB, setMatrixB, 'B', false)}

                <TouchableOpacity
                style={styles.initButton}
                onPress={solveMultiplication}>
                    <Text style={styles.buttonText}>Calculate Result</Text>
                </TouchableOpacity>
            </View>
            )}

            {/* Result Display */}
            {result.length > 0 && renderResultMatrix()}
        </KeyboardAwareScrollView>
    </SafeAreaView>
    // {/* </LinearGradient> */}
  );
};

export default MatrixMultiplication;

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'black',
    textAlign: 'center',
  },
  operationSection: {
    marginBottom: 25,
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: 'black',
    marginBottom: 12,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 25,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  activeToggle: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
  },
  activeToggleText: {
    color: '#667eea',
  },
  dimensionSection: {
    marginBottom: 25,
  },
  dimensionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dimensionColumn: {
    flex: 1,
    marginHorizontal: 8,
  },
  dimensionHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
    marginBottom: 10,
    textAlign: 'center',
  },
  dimensionInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    fontSize: 16,
    textAlign: 'center',
    // color: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  initButton: {
    paddingHorizontal: 20,
    borderRadius: 25,
    width: 345,
    marginLeft: 2,
    height: 50,
    backgroundColor: '#4facfe',
  },
  buttonText: {
    fontSize: 18,
    marginTop: 12,
    alignSelf: 'center',
    fontWeight: 'bold',
    color: 'black',
  },
  matricesSection: {
    marginBottom: 25,
  },
  matrixContainer: {
    marginBottom: 25,
  },
  matrixTitle: {
    fontSize: 20,
    paddingTop: 20,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 12,
    textAlign: 'center',
  },
  matrixWrapper: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  matrixScrollContent: {
    paddingHorizontal: 5,
  },
  matrixGrid: {
    alignItems: 'center',
  },
  matrixRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  matrixCell: {
    width: 60,
    height: 50,
    borderWidth: 2,
    borderColor: 'lightgray',
    borderRadius: 8,
    marginHorizontal: 4,
    textAlign: 'center',
    fontSize: 16,
    backgroundColor: 'white',
    color: '#333',
  },
  solveButton: {
    marginTop: 15,
  },
  resultContainer: {
    marginTop: 20,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 15,
    textAlign: 'center',
  },
  resultGrid: {
    alignItems: 'center',
  },
  resultCell: {
    width: 70,
    height: 50,
    backgroundColor: '#10B981',
    borderRadius: 8,
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  resultCellText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});