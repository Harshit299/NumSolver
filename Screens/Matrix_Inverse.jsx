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

const MatrixInverseCalculator = () => {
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

  // Helper function to calculate determinant (needed for inverse calculation)
  const calculateDeterminant = (mat) => {
    const n = mat.length;
    
    if (n === 1) {
      return mat[0][0];
    }
    
    if (n === 2) {
      return mat[0][0] * mat[1][1] - mat[0][1] * mat[1][0];
    }
    
    let det = 0;
    for (let j = 0; j < n; j++) {
      const sign = Math.pow(-1, j);
      const element = mat[0][j];
      const minor = getMinor(mat, 0, j);
      det += sign * element * calculateDeterminant(minor);
    }
    
    return det;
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

  // Calculate cofactor matrix
  const calculateCofactorMatrix = (mat, currentSteps) => {
    const n = mat.length;
    const cofactorMatrix = Array(n).fill().map(() => Array(n).fill(0));
    
    currentSteps.push({
      title: "Step 2: Calculate Cofactor Matrix",
      description: "Computing cofactor C_ij = (-1)^(i+j) * M_ij for each element, where M_ij is the minor determinant",
      matrix: mat.map(row => [...row])
    });

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const sign = Math.pow(-1, i + j);
        const minor = getMinor(mat, i, j);
        const minorDet = calculateDeterminant(minor);
        cofactorMatrix[i][j] = sign * minorDet;
        
        currentSteps.push({
          title: `Cofactor C_${i+1}${j+1}`,
          description: `C_${i+1}${j+1} = (-1)^(${i+1}+${j+1}) × M_${i+1}${j+1} = ${sign > 0 ? '+' : '-'}1 × ${minorDet.toFixed(6)} = ${cofactorMatrix[i][j].toFixed(6)}`,
          matrix: minor.map(row => [...row])
        });
      }
    }

    currentSteps.push({
      title: "Cofactor Matrix Complete",
      description: "All cofactors calculated. The cofactor matrix C is:",
      matrix: cofactorMatrix.map(row => [...row])
    });

    return cofactorMatrix;
  };

  // Transpose matrix
  const transposeMatrix = (mat) => {
    const n = mat.length;
    const transposed = Array(n).fill().map(() => Array(n).fill(0));
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        transposed[j][i] = mat[i][j];
      }
    }
    
    return transposed;
  };

  // Multiply matrix by scalar
  const multiplyByScalar = (mat, scalar) => {
    return mat.map(row => row.map(val => val * scalar));
  };

  const calculateInverseWithSteps = (mat) => {
    const n = mat.length;
    const currentSteps = [];
    
    // Step 1: Calculate determinant
    currentSteps.push({
      title: "Step 1: Calculate Determinant",
      description: `Starting inverse calculation for ${n}×${n} matrix. First, we need to find det(A)`,
      matrix: mat.map(row => [...row])
    });

    const det = calculateDeterminant(mat);
    
    currentSteps.push({
      title: "Determinant Result",
      description: `det(A) = ${det.toFixed(6)}`,
      matrix: [[`det(A) = ${det.toFixed(6)}`]]
    });

    // Check if matrix is invertible
    if (Math.abs(det) < 1e-10) {
      throw new Error("Matrix is not invertible (determinant is zero or very close to zero)");
    }

    // Step 2: Calculate cofactor matrix
    const cofactorMatrix = calculateCofactorMatrix(mat, currentSteps);

    // Step 3: Transpose cofactor matrix (adjugate matrix)
    const adjugateMatrix = transposeMatrix(cofactorMatrix);
    
    currentSteps.push({
      title: "Step 3: Calculate Adjacent Matrix",
      description: "The Adjacent matrix is the transpose of the cofactor matrix: adj(A) = C^T",
      matrix: adjugateMatrix.map(row => [...row])
    });

    // Step 4: Divide by determinant
    const inverseMatrix = multiplyByScalar(adjugateMatrix, 1 / det);
    
    currentSteps.push({
      title: "Step 4: Calculate Inverse Matrix",
      description: `A^(-1) = (1/det(A)) × adj(A) = (1/${det.toFixed(6)}) × adj(A)`,
      matrix: inverseMatrix.map(row => [...row])
    });

    // Step 5: Verification (A × A^(-1) = I)
    const identity = multiplyMatrices(mat, inverseMatrix);
    
    currentSteps.push({
      title: "Step 5: Verification",
      description: "Verifying A × A^(-1) = I (identity matrix):",
      matrix: identity.map(row => [...row])
    });

    return { inverse: inverseMatrix, steps: currentSteps };
  };

  // Matrix multiplication for verification
  const multiplyMatrices = (mat1, mat2) => {
    const n = mat1.length;
    const result = Array(n).fill().map(() => Array(n).fill(0));
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          result[i][j] += mat1[i][k] * mat2[k][j];
        }
      }
    }
    
    return result;
  };

  const calculateInverse = () => {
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

      const result = calculateInverseWithSteps(numMatrix);
      setSteps(result.steps);
      setResult(result.inverse);
    } catch (err) {
      setError(`Error calculating inverse: ${err.message}`);
      Alert.alert('Error', err.message);
    }
  };

  const fillExample = () => {
    let exampleMatrix;
    if (matrixSize === 2) {
      exampleMatrix = [['2', '3'], ['1', '4']];
    } else if (matrixSize === 3) {
      exampleMatrix = [['2', '-1', '0'], ['1', '0', '1'], ['1', '1', '1']];
    } else if (matrixSize === 4) {
      exampleMatrix = [['1', '0', '0', '1'], ['0', '2', '1', '0'], ['1', '1', '1', '0'], ['0', '0', '1', '1']];
    } else {
      // For larger matrices, create a simple invertible pattern
      exampleMatrix = Array(matrixSize).fill().map((_, i) => 
        Array(matrixSize).fill().map((_, j) => 
          String(i === j ? 2 : (i === j + 1 || j === i + 1) ? 1 : 0)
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
          if (!isNaN(newSize) && newSize >= 2 && newSize <= 6) {
            updateMatrixSize(newSize);
          }
        }}
        keyboardType="numeric"
        maxLength={1}
        placeholder="3"
      />
    </View>
  );

  const renderResult = () => {
    if (!result) return null;

    const cellSize = Math.min(50, (width - 80) / matrixSize);
    
    return (
      <View style={styles.resultContainer}>
        <Text style={styles.resultTitle}>Inverse Matrix A⁻¹:</Text>
        <View style={[styles.matrixGrid, { width: cellSize * matrixSize + 20 }]}>
          {result.map((row, i) =>
            row.map((val, j) => (
              <View
                key={`${i}-${j}`}
                style={[styles.resultCell, { width: cellSize - 5, height: cellSize - 5 }]}
              >
                <Text style={styles.resultCellText}>{val.toFixed(4)}</Text>
              </View>
            ))
          )}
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
      <KeyboardAwareScrollView contentContainerStyle={{padding: 10, paddingBottom: 80}}
                                showsVerticalScrollIndicator={false}
                                extraScrollHeight={180}
                                enableOnAndroid={true}
                                keyboardShouldPersistTaps="handled">
        <ScrollView contentContainerStyle={styles.contentContainer}>
          <View style={styles.header}>
              <Text style={styles.title}>Matrix Inverse Calculator</Text>
              <Text style={styles.subtitle}>
              Calculate matrix inverse with detailed step-by-step solution using cofactor method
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

          <TouchableOpacity style={styles.calculateButton} onPress={calculateInverse}>
              <Text style={styles.calculateButtonText}>Calculate Inverse</Text>
          </TouchableOpacity>

          {error && (
              <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>Error:</Text>
              <Text style={styles.errorText}>{error}</Text>
              </View>
          )}

          {renderResult()}
          {renderSteps()}
        </ScrollView>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 0,
    backgroundColor: '#ffffff',
  },
  contentContainer: {
    padding: 10,
    paddingBottom: 40
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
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
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  sizeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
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
    marginBottom: 12,
  },
  resultCell: {
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 4,
    backgroundColor: '#ffffff',
    margin: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultCellText: {
    fontSize: 12,
    color: '#15803d',
    fontWeight: '500',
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
    paddingVertical: 8,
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

export default MatrixInverseCalculator;
