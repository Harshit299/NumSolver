// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   Alert,
//   Dimensions,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const { width } = Dimensions.get('window');

// const DeterminantCalculator = () => {
//   const [matrixSize, setMatrixSize] = useState(3);
//   const [matrix, setMatrix] = useState(Array(3).fill().map(() => Array(3).fill('')));
//   // const [matrix, setMatrix] = useState('');
//   const [steps, setSteps] = useState([]);
//   const [result, setResult] = useState(null);
//   const [error, setError] = useState(null);

//   const updateMatrixSize = (newSize) => {
//     setMatrixSize(newSize);
//     const newMatrix = Array(newSize).fill().map(() => Array(newSize).fill('0'));
//     setMatrix(newMatrix);
//     setSteps([]);
//     setResult(null);
//     setError(null);
//   };

//   const updateMatrixValue = (row, col, value) => {
//     const newMatrix = matrix.map(r => [...r]);
//     newMatrix[row][col] = value;
//     setMatrix(newMatrix);
//   };

//   const getMinor = (mat, skipRow, skipCol) => {
//     const n = mat.length;
//     const minor = [];
//     for (let i = 0; i < n; i++) {
//       if (i !== skipRow) {
//         const row = [];
//         for (let j = 0; j < n; j++) {
//           if (j !== skipCol) {
//             row.push(mat[i][j]);
//           }
//         }
//         minor.push(row);
//       }
//     }
//     return minor;
//   };

//   const calculateDeterminantWithSteps = (mat, depth = 0, currentSteps = []) => {
//     const n = mat.length;
    
//     // Base case: 1x1 matrix
//     if (n === 1) {
//       currentSteps.push({
//         title: `Base Case - 1×1 Matrix (Depth ${depth})`,
//         description: `det([${mat[0][0].toFixed(2)}]) = ${mat[0][0].toFixed(2)}`,
//         matrix: [[mat[0][0]]]
//       });
//       return { det: mat[0][0], steps: currentSteps };
//     }

//     // Base case: 2x2 matrix
//     if (n === 2) {
//       const det = mat[0][0] * mat[1][1] - mat[0][1] * mat[1][0];
//       currentSteps.push({
//         title: `Base Case - 2×2 Matrix (Depth ${depth})`,
//         description: `Using formula: ad - bc = (${mat[0][0].toFixed(2)})(${mat[1][1].toFixed(2)}) - (${mat[0][1].toFixed(2)})(${mat[1][0].toFixed(2)}) = ${det.toFixed(6)}`,
//         matrix: mat.map(row => [...row])
//       });
//       return { det, steps: currentSteps };
//     }

//     // Expansion along first row for larger matrices
//     if (depth === 0) {
//       currentSteps.push({
//         title: "Initial Matrix",
//         description: `Starting determinant calculation for ${n}×${n} matrix using cofactor expansion along the first row`,
//         matrix: mat.map(row => [...row])
//       });
//     }

//     currentSteps.push({
//       title: `Cofactor Expansion - Row 1 (Depth ${depth})`,
//       description: `Expanding along the first row: det(A) = Σ(-1)^(1+j) × a₁ⱼ × M₁ⱼ for j = 1 to ${n}`,
//       matrix: mat.map(row => [...row])
//     });

//     let det = 0;
//     const terms = [];

//     for (let j = 0; j < n; j++) {
//       const sign = Math.pow(-1, j);
//       const element = mat[0][j];
      
//       if (Math.abs(element) < 1e-10) {
//         currentSteps.push({
//           title: `Term ${j + 1}: Element a₁${j + 1} = 0`,
//           description: `Since a₁${j + 1} = 0, this term contributes 0 to the determinant. Skipping minor calculation.`,
//           matrix: [[`a₁${j + 1} = 0`]]
//         });
//         continue;
//       }

//       const minor = getMinor(mat, 0, j);
      
//       currentSteps.push({
//         title: `Term ${j + 1}: Minor M₁${j + 1}`,
//         description: `Element a₁${j + 1} = ${element.toFixed(2)}, Sign = ${sign > 0 ? '+' : '-'}, Computing minor by removing row 1 and column ${j + 1}:`,
//         matrix: minor.map(row => [...row])
//       });

//       const minorResult = calculateDeterminantWithSteps(minor, depth + 1, currentSteps);
//       currentSteps = minorResult.steps;
      
//       const term = sign * element * minorResult.det;
//       terms.push({
//         sign: sign > 0 ? '+' : '-',
//         element: element,
//         minorDet: minorResult.det,
//         value: term
//       });

//       currentSteps.push({
//         title: `Term ${j + 1}: Calculation`,
//         description: `Cofactor C₁${j + 1} = ${sign > 0 ? '+' : '-'}${element.toFixed(2)} × ${minorResult.det.toFixed(6)} = ${term.toFixed(6)}`,
//         matrix: [[`C₁${j + 1} = ${term.toFixed(6)}`]]
//       });

//       det += term;
//     }

//     // Summary of all terms
//     const termsSummary = terms.map((term, index) => 
//       `${index > 0 && term.sign === '+' ? ' + ' : term.sign === '-' ? ' - ' : ''}${Math.abs(term.value).toFixed(6)}`
//     ).join('');

//     currentSteps.push({
//       title: `Final Sum (Depth ${depth})`,
//       description: `det(A) = ${termsSummary} = ${det.toFixed(6)}`,
//       matrix: [[`det = ${det.toFixed(6)}`]]
//     });

//     return { det, steps: currentSteps };
//   };

//   const calculateDeterminant = () => {
//     setError(null);
//     setSteps([]);
//     setResult(null);

//     try {
//       // Convert string matrix to number matrix
//       const numMatrix = matrix.map(row => 
//         row.map(val => {
//           const num = parseFloat(val);
//           if (isNaN(num)) {
//             throw new Error(`Invalid number: "${val}"`);
//           }
//           return num;
//         })
//       );

//       const result = calculateDeterminantWithSteps(numMatrix);
//       setSteps(result.steps);
//       setResult(result.det);
//     } catch (err) {
//       setError(`Error calculating determinant: ${err.message}`);
//       Alert.alert('Error', err.message);
//     }
//   };

//   const fillExample = () => {
//     let exampleMatrix;
//     if (matrixSize === 2) {
//       exampleMatrix = [['2', '3'], ['1', '4']];
//     } else if (matrixSize === 3) {
//       exampleMatrix = [['2', '-1', '3'], ['1', '0', '4'], ['-1', '2', '1']];
//     } else if (matrixSize === 4) {
//       exampleMatrix = [['1', '2', '0', '1'], ['3', '1', '2', '0'], ['0', '1', '3', '2'], ['2', '0', '1', '4']];
//     } else {
//       // For larger matrices, create a simple pattern
//       exampleMatrix = Array(matrixSize).fill().map((_, i) => 
//         Array(matrixSize).fill().map((_, j) => 
//           String(i === j ? matrixSize - i : (i + j) % 3)
//         )
//       );
//     }
//     setMatrix(exampleMatrix);
//   };

//   const clearMatrix = () => {
//     setMatrix(Array(matrixSize).fill().map(() => Array(matrixSize).fill('0')));
//     setSteps([]);
//     setResult(null);
//     setError(null);
//   };

//   const renderMatrix = () => {
//     const cellSize = Math.min(60, (width - 60) / matrixSize);
    
//     return (
//       <View style={styles.matrixContainer}>
//         <Text style={styles.matrixTitle}>Matrix A ({matrixSize}×{matrixSize}):</Text>
//         <View style={[styles.matrixGrid, { width: cellSize * matrixSize + 20 }]}>
//           {matrix.map((row, i) =>
//             row.map((val, j) => (
//               <TextInput
//                 key={`${i}-${j}`}
//                 style={[styles.matrixInput, { width: cellSize - 5, height: cellSize - 5 }]}
//                 value={val}
//                 onChangeText={(text) => updateMatrixValue(i, j, text)}
//                 keyboardType="numeric"
//                 textAlign="center"
//                 placeholder="0"
//               />
//             ))
//           )}
//         </View>
//       </View>
//     );
//   };

//   const renderSizeInput = () => (
//     <View style={styles.sizeContainer}>
//       <Text style={styles.sizeLabel}>Enter Matrix Size (2 to 8):</Text>
//       <TextInput
//         style={styles.sizeInput}
//         value={matrixSize.toString()}
//         onChangeText={(text) => {
//           const newSize = parseInt(text);
//           if (!isNaN(newSize) && newSize >= 2 && newSize <= 8) {
//             setMatrixSize(newSize);           // ✅ update state
//             updateMatrixSize(newSize);        // ✅ update matrix with new size
//           }
//         }}
//         keyboardType="numeric"
//         maxLength={1}
//         placeholder="3"
//       />
//     </View>
//   );




//   const renderSteps = () => {
//     if (steps.length === 0) return null;

//     return (
//       <View style={styles.stepsContainer}>
//         <Text style={styles.sectionTitle}>Solution Steps:</Text>
        
//         {steps.map((step, index) => (
//           <View key={index} style={styles.stepBox}>
//             <Text style={styles.stepTitle}>{step.title}</Text>
//             <Text style={styles.stepDescription}>{step.description}</Text>
            
//             {step.matrix && (
//               <View style={styles.matrixDisplay}>
//                 {step.matrix.map((row, rowIndex) => (
//                   <View key={rowIndex} style={styles.matrixDisplayRow}>
//                     <Text style={styles.matrixDisplayText}>
//                       [{row.map(val => typeof val === 'number' ? val.toFixed(4) : val).join('  ')}]
//                     </Text>
//                   </View>
//                 ))}
//               </View>
//             )}
//           </View>
//         ))}
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
//         <ScrollView contentContainerStyle={styles.contentContainer}>
//         <View style={styles.header}>
//             <Text style={styles.title}>Determinant Calculator</Text>
//             <Text style={styles.subtitle}>
//             Calculate matrix determinant with detailed step-by-step solution using cofactor expansion
//             </Text>
//         </View>

//         {renderSizeInput()}
//         {renderMatrix()}

//         <View style={styles.actionButtons}>
//             <TouchableOpacity style={styles.exampleButton} onPress={fillExample}>
//             <Text style={styles.buttonText}>Fill Example</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.clearButton} onPress={clearMatrix}>
//             <Text style={styles.buttonText}>Clear Matrix</Text>
//             </TouchableOpacity>
//         </View>

//         <TouchableOpacity style={styles.calculateButton} onPress={calculateDeterminant}>
//             <Text style={styles.calculateButtonText}>Calculate Determinant</Text>
//         </TouchableOpacity>

//         {error && (
//             <View style={styles.errorContainer}>
//             <Text style={styles.errorTitle}>Error:</Text>
//             <Text style={styles.errorText}>{error}</Text>
//             </View>
//         )}

//         {result !== null && (
//             <View style={styles.resultContainer}>
//             <Text style={styles.resultTitle}>Final Result:</Text>
//             <Text style={styles.resultValue}>det(A) = {result.toFixed(6)}</Text>
//             </View>
//         )}

//         {renderSteps()}
//         </ScrollView>
//     </SafeAreaView>
//     );






// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     paddingTop: 20,
//     backgroundColor: '#ffffff',
//   },
//   contentContainer: {
//     padding: 20,
//     paddingBottom: 50
//   },
//   header: {
//     marginBottom: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#1f2937',
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 16,
//     color: '#6b7280',
//     lineHeight: 22,
//   },
//   sizeContainer: {
//     marginBottom: 20,
//     padding: 16,
//     backgroundColor: '#f9fafb',
//     borderRadius: 8,
//   },
//   sizeLabel: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#374151',
//     marginBottom: 12,
//   },
//   sizeButtons: {
//     flexDirection: 'row',
//     gap: 8,
//   },
//   sizeButton: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#d1d5db',
//     borderRadius: 6,
//   },
//   sizeButtonActive: {
//     backgroundColor: '#2563eb',
//     borderColor: '#2563eb',
//   },
//   sizeButtonText: {
//     fontSize: 14,
//     fontWeight: '500',
//     color: '#374151',
//   },
//   sizeButtonTextActive: {
//     color: '#ffffff',
//   },
//   matrixContainer: {
//     marginBottom: 20,
//   },
//   matrixTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#1f2937',
//     marginBottom: 12,
//   },
//   matrixGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     padding: 10,
//     backgroundColor: '#f9fafb',
//     borderRadius: 8,
//     alignSelf: 'center',
//   },
//   matrixInput: {
//     borderWidth: 1,
//     borderColor: '#d1d5db',
//     borderRadius: 4,
//     backgroundColor: '#ffffff',
//     fontSize: 14,
//     margin: 2,
//   },
//   actionButtons: {
//     flexDirection: 'row',
//     gap: 12,
//     marginBottom: 20,
//   },
//   exampleButton: {
//     flex: 1,
//     paddingVertical: 12,
//     backgroundColor: '#4CAF50',
//     borderRadius: 6,
//     alignItems: 'center',
//   },
//   clearButton: {
//     flex: 1,
//     paddingVertical: 12,
//     backgroundColor: '#f44336',
//     borderRadius: 6,
//     alignItems: 'center',
//   },
//   buttonText: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   calculateButton: {
//     paddingVertical: 16,
//     backgroundColor: '#2563eb',
//     borderRadius: 6,
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   calculateButtonText: {
//     color: '#ffffff',
//     fontSize: 18,
//     fontWeight: '600',
//   },
//   errorContainer: {
//     padding: 16,
//     backgroundColor: '#fef2f2',
//     borderWidth: 1,
//     borderColor: '#fecaca',
//     borderRadius: 8,
//     marginBottom: 20,
//   },
//   errorTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#991b1b',
//     marginBottom: 4,
//   },
//   errorText: {
//     fontSize: 14,
//     color: '#7f1d1d',
//     lineHeight: 20,
//   },
//   resultContainer: {
//     padding: 16,
//     backgroundColor: '#f0fdf4',
//     borderWidth: 1,
//     borderColor: '#bbf7d0',
//     borderRadius: 8,
//     marginBottom: 20,
//   },
//   resultTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#166534',
//     marginBottom: 8,
//   },
//   resultValue: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#15803d',
//   },
//   stepsContainer: {
//     marginTop: 20,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#1f2937',
//     marginBottom: 16,
//   },
//   stepBox: {
//     padding: 16,
//     backgroundColor: '#f9fafb',
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     borderRadius: 8,
//     marginBottom: 12,
//   },
//   stepTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#1d4ed8',
//     marginBottom: 8,
//   },
//   stepDescription: {
//     fontSize: 14,
//     color: '#374151',
//     lineHeight: 20,
//     marginBottom: 12,
//   },
//   matrixDisplay: {
//     backgroundColor: '#ffffff',
//     padding: 12,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#d1d5db',
//   },
//   matrixDisplayRow: {
//     alignItems: 'center',
//     marginBottom: 4,
//   },
//   matrixDisplayText: {
//     fontFamily: 'monospace',
//     fontSize: 12,
//     color: '#374151',
//     textAlign: 'center',
//   },
//   sizeInput: {
//     borderWidth: 1,
//     borderColor: '#d1d5db',
//     borderRadius: 6,
//     paddingVertical: 8,
//     paddingHorizontal: 16,
//     fontSize: 16,
//     color: '#111827',
//     backgroundColor: '#ffffff',
//     width: 100,
//     alignSelf: 'center',
//     textAlign: 'center',
//     marginTop: 8,
//   },

// });

// export default DeterminantCalculator;















































import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const { width } = Dimensions.get('window');

const DeterminantCalculator = () => {
  const [matrixSize, setMatrixSize] = useState();
  const [matrix, setMatrix] = useState(Array(3).fill().map(() => Array(3).fill('')));
  const [steps, setSteps] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const updateMatrixSize = (newSize) => {
    setMatrixSize(newSize);
    const newMatrix = Array(newSize).fill().map(() => Array(newSize).fill('0'));
    setMatrix(newMatrix);
    setSteps([]);
    setResult(null);
    setError(null);
  };

  const updateMatrixValue = (row, col, value) => {
    const newMatrix = [...matrix];
    newMatrix[row][col] = value;
    setMatrix(newMatrix);
  };

  const getMinor = (mat, skipRow, skipCol) => {
    const n = mat.length;
    const minor = [];
    for (let i = 0; i < n; i++) {
      if (i !== skipRow) {
        const row = [];
        for (let j = 0; j < n; j++) {
          if (j !== skipCol) {
            row.push(mat[i][j]);
          }
        }
        minor.push(row);
      }
    }
    return minor;
  };

  const calculateDeterminantWithSteps = (mat, depth = 0, currentSteps = []) => {
    const n = mat.length;
    
    // Base case: 1x1 matrix
    if (n === 1) {
      currentSteps.push({
        title: `Base Case - 1×1 Matrix (Depth ${depth})`,
        description: `det([${mat[0][0].toFixed(2)}]) = ${mat[0][0].toFixed(2)}`,
        matrix: [[mat[0][0]]]
      });
      return { det: mat[0][0], steps: currentSteps };
    }

    // Base case: 2x2 matrix
    if (n === 2) {
      const det = mat[0][0] * mat[1][1] - mat[0][1] * mat[1][0];
      currentSteps.push({
        title: `Base Case - 2×2 Matrix (Depth ${depth})`,
        description: `Using formula: ad - bc = (${mat[0][0].toFixed(2)})(${mat[1][1].toFixed(2)}) - (${mat[0][1].toFixed(2)})(${mat[1][0].toFixed(2)}) = ${det.toFixed(6)}`,
        matrix: mat.map(row => [...row])
      });
      return { det, steps: currentSteps };
    }

    // Expansion along first row for larger matrices
    if (depth === 0) {
      currentSteps.push({
        title: "Initial Matrix",
        description: `Starting determinant calculation for ${n}×${n} matrix using cofactor expansion along the first row`,
        matrix: mat.map(row => [...row])
      });
    }

    currentSteps.push({
      title: `Cofactor Expansion - Row 1 (Depth ${depth})`,
      description: `Expanding along the first row: det(A) = Σ(-1)^(1+j) × a₁ⱼ × M₁ⱼ for j = 1 to ${n}`,
      matrix: mat.map(row => [...row])
    });

    let det = 0;
    const terms = [];

    for (let j = 0; j < n; j++) {
      const sign = Math.pow(-1, j);
      const element = mat[0][j];
      
      if (Math.abs(element) < 1e-10) {
        currentSteps.push({
          title: `Term ${j + 1}: Element a₁${j + 1} = 0`,
          description: `Since a₁${j + 1} = 0, this term contributes 0 to the determinant. Skipping minor calculation.`,
          matrix: [[`a₁${j + 1} = 0`]]
        });
        continue;
      }

      const minor = getMinor(mat, 0, j);
      
      currentSteps.push({
        title: `Term ${j + 1}: Minor M₁${j + 1}`,
        description: `Element a₁${j + 1} = ${element.toFixed(2)}, Sign = ${sign > 0 ? '+' : '-'}, Computing minor by removing row 1 and column ${j + 1}:`,
        matrix: minor.map(row => [...row])
      });

      const minorResult = calculateDeterminantWithSteps(minor, depth + 1, currentSteps);
      currentSteps = minorResult.steps;
      
      const term = sign * element * minorResult.det;
      terms.push({
        sign: sign > 0 ? '+' : '-',
        element: element,
        minorDet: minorResult.det,
        value: term
      });

      currentSteps.push({
        title: `Term ${j + 1}: Calculation`,
        description: `Cofactor C₁${j + 1} = ${sign > 0 ? '+' : '-'}${element.toFixed(2)} × ${minorResult.det.toFixed(6)} = ${term.toFixed(6)}`,
        matrix: [[`C₁${j + 1} = ${term.toFixed(6)}`]]
      });

      det += term;
    }

    // Summary of all terms
    const termsSummary = terms.map((term, index) => 
      `${index > 0 && term.sign === '+' ? ' + ' : term.sign === '-' ? ' - ' : ''}${Math.abs(term.value).toFixed(6)}`
    ).join('');

    currentSteps.push({
      title: `Final Sum (Depth ${depth})`,
      description: `det(A) = ${termsSummary} = ${det.toFixed(6)}`,
      matrix: [[`det = ${det.toFixed(6)}`]]
    });

    return { det, steps: currentSteps };
  };

  const calculateDeterminant = () => {
    setError(null);
    setSteps([]);
    setResult(null);

    try {
      // Convert string matrix to number matrix
      const numMatrix = matrix.map(row => 
        row.map(val => {
          const num = parseFloat(val);
          if (isNaN(num)) {
            throw new Error(`Invalid number: "${val}"`);
          }
          return num;
        })
      );

      const result = calculateDeterminantWithSteps(numMatrix);
      setSteps(result.steps);
      setResult(result.det);
    } catch (err) {
      setError(`Error calculating determinant: ${err.message}`);
      Alert.alert('Error', err.message);
    }
  };

  const fillExample = () => {
    let exampleMatrix;
    if (matrixSize === 2) {
      exampleMatrix = [['2', '3'], ['1', '4']];
    } else if (matrixSize === 3) {
      exampleMatrix = [['2', '-1', '3'], ['1', '0', '4'], ['-1', '2', '1']];
    } else if (matrixSize === 4) {
      exampleMatrix = [['1', '2', '0', '1'], ['3', '1', '2', '0'], ['0', '1', '3', '2'], ['2', '0', '1', '4']];
    } else {
      // For larger matrices, create a simple pattern
      exampleMatrix = Array(matrixSize).fill().map((_, i) => 
        Array(matrixSize).fill().map((_, j) => 
          String(i === j ? matrixSize - i : (i + j) % 3)
        )
      );
    }
    setMatrix(exampleMatrix);
  };

  const clearMatrix = () => {
    setMatrix(Array(matrixSize).fill().map(() => Array(matrixSize).fill('0')));
    setSteps([]);
    setResult(null);
    setError(null);
  };

  const renderMatrix = () => {
    const cellSize = Math.min(60, (width - 60) / matrixSize);
    
    return (
      <View style={styles.matrixContainer}>
        <Text style={styles.matrixTitle}>Matrix A ({matrixSize}×{matrixSize}):</Text>
        <View style={[styles.matrixGrid, { width: cellSize * matrixSize + 20 }]}>
          {matrix.map((row, i) =>
            row.map((val, j) => (
              <TextInput
                key={`${i}-${j}`}
                style={[styles.matrixInput, { width: cellSize - 5, height: cellSize - 5 }]}
                value={val}
                onChangeText={(text) => updateMatrixValue(i, j, text)}
                keyboardType="numeric"
                textAlign="center"
                placeholder="0"
              />
            ))
          )}
        </View>
      </View>
    );
  };

  const renderSizeInput = () => (
    <View style={styles.sizeContainer}>
      <Text style={styles.sizeLabel}>Enter Matrix Size (2-10):</Text>
      <TextInput
        style={styles.sizeInput}
        value={matrixSize}
        onChangeText={(text) => {
          const newSize = parseInt(text);
          if (!isNaN(newSize) && newSize >= 2 && newSize <= 8) {
            updateMatrixSize(newSize);        // ✅ Only call updateMatrixSize
          }
        }}
        keyboardType="numeric"
        maxLength={2}
        placeholder="3"
      />
    </View>
  );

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
                      [{row.map(val => typeof val === 'number' ? val.toFixed(4) : val).join('  ')}]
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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <KeyboardAwareScrollView contentContainerStyle={{padding: 20, paddingBottom: 80}}
                                showsVerticalScrollIndicator={false}
                                extraScrollHeight={180}
                                enableOnAndroid={true}
                                keyboardShouldPersistTaps="handled">
        <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
            <Text style={styles.title}>Determinant Calculator</Text>
            <Text style={styles.subtitle}>
            Calculate matrix determinant with detailed step-by-step solution using cofactor expansion
            </Text>
        </View>

        {renderSizeInput()}
        {renderMatrix()}

        <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.exampleButton} onPress={fillExample}>
            <Text style={styles.buttonText}>Fill Example</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.clearButton} onPress={clearMatrix}>
            <Text style={styles.buttonText}>Clear Matrix</Text>
            </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.calculateButton} onPress={calculateDeterminant}>
            <Text style={styles.calculateButtonText}>Calculate Determinant</Text>
        </TouchableOpacity>

        {error && (
            <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Error:</Text>
            <Text style={styles.errorText}>{error}</Text>
            </View>
        )}

        {result !== null && (
            <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>Final Result:</Text>
            <Text style={styles.resultValue}>det(A) = {result.toFixed(6)}</Text>
            </View>
        )}

        {renderSteps()}
        </ScrollView>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    backgroundColor: '#ffffff',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 22,
  },
  sizeContainer: {
    width: 330,
    height: 120,
    marginBottom: 20,
    // padding: 16,
    marginRight: 30,
    marginLeft: -10,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  sizeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
    marginBottom: 15,
    marginLeft: 8
  },
  sizeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sizeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
  },
  sizeButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  sizeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  sizeButtonTextActive: {
    color: '#ffffff',
  },
  matrixContainer: {
    marginBottom: 20,
  },
  matrixTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  matrixGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    alignSelf: 'center',
  },
  matrixInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 4,
    backgroundColor: '#ffffff',
    fontSize: 14,
    margin: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  exampleButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 6,
    alignItems: 'center',
  },
  clearButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#f44336',
    borderRadius: 6,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  calculateButton: {
    paddingVertical: 16,
    backgroundColor: '#2563eb',
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 20,
  },
  calculateButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  errorContainer: {
    padding: 16,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#991b1b',
    marginBottom: 4,
  },
  errorText: {
    fontSize: 14,
    color: '#7f1d1d',
    lineHeight: 20,
  },
  resultContainer: {
    padding: 16,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#166534',
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#15803d',
  },
  stepsContainer: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  stepBox: {
    padding: 16,
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    marginBottom: 12,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1d4ed8',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
  },
  matrixDisplay: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  matrixDisplayRow: {
    alignItems: 'center',
    marginBottom: 4,
  },
  matrixDisplayText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
  },
  sizeInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingVertical: 15,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#ffffff',
    width: 100,
    alignSelf: 'center',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default DeterminantCalculator;