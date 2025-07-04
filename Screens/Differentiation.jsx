import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Differentiation = () => {
  const [functionInput, setFunctionInput] = useState('x^2 + 3*x + 2');
  const [pointValue, setPointValue] = useState('1');
  const [stepSize, setStepSize] = useState('0.0001');
  const [method, setMethod] = useState('central');
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const [derivativeExpression, setDerivativeExpression] = useState('');

  const methods = [
    { value: 'central', label: 'Central Difference', description: 'Most accurate' },
    { value: 'forward', label: 'Forward Difference', description: 'Good for right boundary' },
    { value: 'backward', label: 'Backward Difference', description: 'Good for left boundary' }
  ];

  const functionExamples = [
    'x^2 + 3*x + 2',
    'sin(x)',
    'cos(x)',
    'tan(x)',
    'exp(x)',
    'ln(x)',
    'sqrt(x)',
    'x^3 - 2*x^2 + x - 1',
    '2*x^4 + 3*x^3 - x^2 + 5',
    'sin(x) + cos(x)',
    'x*exp(x)',
    'ln(x)/x',
    'sin(x)*cos(x)',
    'x^2*sin(x)',
    'exp(x)*ln(x)',
    'x*sin(x) + cos(x)',
    '(x^2 + 1)/(x - 1)',
    'sin(x^2)',
    'ln(x^2 + 1)',
    'sqrt(x^2 + 1)'
  ];

  // Calculate derivative expression when function input changes
  useEffect(() => {
    if (functionInput.trim()) {
      const derivative = calculateSymbolicDerivative(functionInput);
      setDerivativeExpression(derivative);
    } else {
      setDerivativeExpression('');
    }
  }, [functionInput]);

  // Enhanced symbolic derivative calculator
  const calculateSymbolicDerivative = (func) => {
    try {
      let f = func.toLowerCase().trim();
      
      // Remove spaces for easier parsing
      f = f.replace(/\s+/g, '');
      
      return differentiateExpression(f);
    } catch (error) {
      return `d/dx[${func}]`;
    }
  };

  // Main differentiation function
  const differentiateExpression = (expr) => {
    // Handle constants (numbers only)
    if (/^[+-]?\d+(\.\d+)?$/.test(expr)) {
      return '0';
    }
    
    // Handle simple x
    if (expr === 'x') {
      return '1';
    }
    
    // Handle addition and subtraction (lowest precedence)
    let terms = parseAdditionSubtraction(expr);
    if (terms.length > 1) {
      return terms.map(term => differentiateExpression(term)).join(' + ').replace(/\+ -/g, ' - ');
    }
    
    // Handle multiplication and division
    let factors = parseMultiplicationDivision(expr);
    if (factors.length > 1) {
      return handleProductQuotientRule(factors);
    }
    
    // Handle function composition (chain rule)
    let chainResult = handleChainRule(expr);
    if (chainResult) {
      return chainResult;
    }
    
    // Handle basic functions
    return handleBasicFunctions(expr);
  };

  // Parse addition and subtraction
  const parseAdditionSubtraction = (expr) => {
    let terms = [];
    let current = '';
    let parenCount = 0;
    let i = 0;
    
    while (i < expr.length) {
      let char = expr[i];
      
      if (char === '(') parenCount++;
      else if (char === ')') parenCount--;
      
      if ((char === '+' || char === '-') && parenCount === 0 && i > 0) {
        if (current.trim()) terms.push(current.trim());
        current = char === '-' ? '-' : '';
      } else {
        current += char;
      }
      i++;
    }
    
    if (current.trim()) terms.push(current.trim());
    return terms.length > 1 ? terms : [expr];
  };

  // Parse multiplication and division
  const parseMultiplicationDivision = (expr) => {
    // Handle division first
    let divisionMatch = expr.match(/^(.+?)\/(.+)$/);
    if (divisionMatch) {
      return [{ type: 'division', numerator: divisionMatch[1], denominator: divisionMatch[2] }];
    }
    
    // Handle multiplication
    let factors = [];
    let current = '';
    let parenCount = 0;
    
    for (let i = 0; i < expr.length; i++) {
      let char = expr[i];
      
      if (char === '(') parenCount++;
      else if (char === ')') parenCount--;
      
      if (char === '*' && parenCount === 0) {
        if (current.trim()) factors.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    if (current.trim()) factors.push(current.trim());
    
    // Also handle implicit multiplication (like 2x, xsin(x))
    if (factors.length === 1) {
      let implicitFactors = parseImplicitMultiplication(expr);
      if (implicitFactors.length > 1) {
        return implicitFactors;
      }
    }
    
    return factors.length > 1 ? factors : [expr];
  };

  // Parse implicit multiplication
  const parseImplicitMultiplication = (expr) => {
    // Handle cases like 2x, 3x^2, xsin(x), etc.
    let match;
    
    // Number followed by x or function
    match = expr.match(/^([+-]?\d*\.?\d+)(.+)$/);
    if (match && match[1] !== expr) {
      return [match[1], match[2]];
    }
    
    // x followed by function
    match = expr.match(/^x(.+)$/);
    if (match && /^(sin|cos|tan|exp|ln|log|sqrt)\(/.test(match[1])) {
      return ['x', match[1]];
    }
    
    return [expr];
  };

  // Handle product and quotient rules
  const handleProductQuotientRule = (factors) => {
    if (factors.length === 1 && factors[0].type === 'division') {
      // Quotient rule: (u/v)' = (u'v - uv')/v²
      let u = factors[0].numerator;
      let v = factors[0].denominator;
      let uPrime = differentiateExpression(u);
      let vPrime = differentiateExpression(v);
      
      if (vPrime === '0') {
        return `(${uPrime})/(${v})`;
      }
      
      return `((${uPrime})*(${v}) - (${u})*(${vPrime}))/(${v})^2`;
    }
    
    // Product rule for multiple factors: (uv)' = u'v + uv'
    if (factors.length === 2) {
      let u = factors[0];
      let v = factors[1];
      let uPrime = differentiateExpression(u);
      let vPrime = differentiateExpression(v);
      
      let result = [];
      if (uPrime !== '0') {
        result.push(uPrime === '1' ? v : vPrime === '1' ? u : `(${uPrime})*(${v})`);
      }
      if (vPrime !== '0') {
        result.push(vPrime === '1' ? u : uPrime === '1' ? v : `(${u})*(${vPrime})`);
      }
      
      return result.length === 0 ? '0' : result.join(' + ');
    }
    
    return `d/dx[${factors.join('*')}]`;
  };

  // Handle chain rule for composite functions
  const handleChainRule = (expr) => {
    let match;
    
    // sin(u), cos(u), tan(u) where u is not just x
    match = expr.match(/^(sin|cos|tan)\((.+)\)$/);
    if (match) {
      let func = match[1];
      let inner = match[2];
      
      if (inner === 'x') {
        return handleBasicFunctions(expr);
      }
      
      let innerDerivative = differentiateExpression(inner);
      if (innerDerivative === '0') return '0';
      
      let outerDerivative;
      switch (func) {
        case 'sin': outerDerivative = `cos(${inner})`; break;
        case 'cos': outerDerivative = `-sin(${inner})`; break;
        case 'tan': outerDerivative = `sec²(${inner})`; break;
      }
      
      return innerDerivative === '1' ? outerDerivative : `(${outerDerivative})*(${innerDerivative})`;
    }
    
    // exp(u), ln(u) where u is not just x
    match = expr.match(/^(exp|ln|log|sqrt)\((.+)\)$/);
    if (match) {
      let func = match[1];
      let inner = match[2];
      
      if (inner === 'x') {
        return handleBasicFunctions(expr);
      }
      
      let innerDerivative = differentiateExpression(inner);
      if (innerDerivative === '0') return '0';
      
      let outerDerivative;
      switch (func) {
        case 'exp': outerDerivative = `exp(${inner})`; break;
        case 'ln': outerDerivative = `1/(${inner})`; break;
        case 'log': outerDerivative = `1/((${inner})*ln(10))`; break;
        case 'sqrt': outerDerivative = `1/(2*sqrt(${inner}))`; break;
      }
      
      return innerDerivative === '1' ? outerDerivative : `(${outerDerivative})*(${innerDerivative})`;
    }
    
    // Power rule with function: (u^n)' = n*u^(n-1)*u'
    match = expr.match(/^(.+)\^([+-]?\d*\.?\d+)$/);
    if (match) {
      let base = match[1];
      let exponent = parseFloat(match[2]);
      
      if (base === 'x') {
        return handleBasicFunctions(expr);
      }
      
      let baseDerivative = differentiateExpression(base);
      if (baseDerivative === '0') return '0';
      
      if (exponent === 0) return '0';
      if (exponent === 1) return baseDerivative;
      
      let newExponent = exponent - 1;
      let coefficient = exponent;
      
      if (newExponent === 0) {
        return baseDerivative === '1' ? coefficient.toString() : `${coefficient}*(${baseDerivative})`;
      }
      
      if (newExponent === 1) {
        let powerTerm = `${coefficient}*(${base})`;
        return baseDerivative === '1' ? powerTerm : `(${powerTerm})*(${baseDerivative})`;
      }
      
      let powerTerm = `${coefficient}*(${base})^${newExponent}`;
      return baseDerivative === '1' ? powerTerm : `(${powerTerm})*(${baseDerivative})`;
    }
    
    return null;
  };

  // Handle basic functions and expressions
  const handleBasicFunctions = (expr) => {
    // Handle coefficients with x (like 3*x, -2*x, 5x)
    let match = expr.match(/^([+-]?\d*\.?\d*)\*?x$/);
    if (match) {
      let coeff = match[1];
      if (coeff === '' || coeff === '+') return '1';
      if (coeff === '-') return '-1';
      return coeff;
    }
    
    // Handle powers of x (x^n, 3*x^2, etc.)
    match = expr.match(/^([+-]?\d*\.?\d*)\*?x\^([+-]?\d*\.?\d+)$/);
    if (match) {
      let coeff = match[1];
      if (coeff === '' || coeff === '+') coeff = '1';
      if (coeff === '-') coeff = '-1';
      
      let power = parseFloat(match[2]);
      
      if (power === 0) return '0';
      if (power === 1) return coeff === '1' ? '1' : coeff === '-1' ? '-1' : coeff;
      
      let newCoeff = parseFloat(coeff) * power;
      let newPower = power - 1;
      
      if (newPower === 0) return newCoeff.toString();
      if (newPower === 1) {
        return newCoeff === 1 ? 'x' : newCoeff === -1 ? '-x' : `${newCoeff}*x`;
      }
      
      return `${newCoeff}*x^${newPower}`;
    }
    
    // Handle basic trigonometric functions
    if (expr === 'sin(x)') return 'cos(x)';
    if (expr === 'cos(x)') return '-sin(x)';
    if (expr === 'tan(x)') return 'sec²(x)';
    
    // Handle exponential and logarithmic functions
    if (expr === 'exp(x)' || expr === 'e^x') return 'exp(x)';
    if (expr === 'ln(x)') return '1/x';
    if (expr === 'log(x)') return '1/(x*ln(10))';
    if (expr === 'sqrt(x)') return '1/(2*sqrt(x))';
    
    // For unrecognized expressions, return general form
    return `d/dx[${expr}]`;
  };

  // Function evaluator for numerical computation
  const evaluateFunction = (func, x) => {
    try {
      // Replace mathematical functions and constants
      let expression = func
        .replace(/\^/g, '**')
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/exp/g, 'Math.exp')
        .replace(/ln/g, 'Math.log')
        .replace(/log/g, 'Math.log10')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/pi/g, 'Math.PI')
        .replace(/e(?![a-z])/g, 'Math.E')
        .replace(/x/g, x.toString());
      
      // Evaluate the expression
      return Function('"use strict"; return (' + expression + ')')();
    } catch (error) {
      throw new Error('Invalid function');
    }
  };

  // Numerical differentiation
  const calculateNumericalDerivative = (func, point, stepSize, method) => {
    const h = parseFloat(stepSize);
    const x = parseFloat(point);
    
    try {
      const f_x = evaluateFunction(func, x);
      let derivative;
      
      switch (method) {
        case 'forward':
          const f_x_plus_h = evaluateFunction(func, x + h);
          derivative = (f_x_plus_h - f_x) / h;
          break;
          
        case 'backward':
          const f_x_minus_h = evaluateFunction(func, x - h);
          derivative = (f_x - f_x_minus_h) / h;
          break;
          
        case 'central':
        default:
          const f_x_plus_h_central = evaluateFunction(func, x + h);
          const f_x_minus_h_central = evaluateFunction(func, x - h);
          derivative = (f_x_plus_h_central - f_x_minus_h_central) / (2 * h);
          break;
      }
      
      return {
        function_value: f_x,
        derivative: derivative,
        derivative_expression: derivativeExpression,
        point: x,
        step_size: h,
        method: method
      };
    } catch (error) {
      throw new Error('Error evaluating function: ' + error.message);
    }
  };

  const calculateDerivative = async () => {
    if (!functionInput.trim() || !pointValue.trim() || !stepSize.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsCalculating(true);
    setResult(null);

    try {
      // Simulate some processing time
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const result = calculateNumericalDerivative(
        functionInput,
        pointValue,
        stepSize,
        method
      );
      
      setResult(result);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setIsCalculating(false);
    }
  };

  const clearAll = () => {
    setFunctionInput('x^2 + 3*x + 2');
    setPointValue('1');
    setStepSize('0.0001');
    setMethod('central');
    setResult(null);
  };

  const insertExample = (example) => {
    setFunctionInput(example);
    setShowExamples(false);
  };

  const renderMethodSelector = () => (
    <View style={styles.methodContainer}>
      <Text style={styles.label}>Differentiation Method:</Text>
      {methods.map((methodOption) => (
        <TouchableOpacity
          key={methodOption.value}
          style={[
            styles.methodOption,
            method === methodOption.value && styles.selectedMethod
          ]}
          onPress={() => setMethod(methodOption.value)}
        >
          <Text style={[
            styles.methodText,
            method === methodOption.value && styles.selectedMethodText
          ]}>
            {methodOption.label}
          </Text>
          <Text style={styles.methodDescription}>
            {methodOption.description}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderDerivativeExpression = () => (
    <View style={styles.derivativeContainer}>
      <Text style={styles.label}>Derivative f'(x):</Text>
      <View style={styles.derivativeDisplay}>
        <Text style={styles.derivativeText}>
          {derivativeExpression || 'Enter a function to see its derivative'}
        </Text>
      </View>
    </View>
  );

  const renderResult = () => {
    if (!result) return null;

    return (
      <View style={styles.resultContainer}>
        <Text style={styles.resultTitle}>Results</Text>

        <View style={styles.resultItem}>
          <Text style={styles.resultLabel}>Function Value f({result.point}):</Text>
          <Text style={styles.resultValue}>{result.function_value.toFixed(6)}</Text>
        </View>

        <View style={styles.resultItem}>
          <Text style={styles.resultLabel}>Derivative Expression:</Text>
          <Text style={styles.resultValue}>{result.derivative_expression}</Text>
        </View>

        <View style={styles.resultItem}>
          <Text style={styles.resultLabel}>Numerical Derivative f'({result.point}):</Text>
          <Text style={styles.resultValue}>{result.derivative.toFixed(6)}</Text>
        </View>

        <View style={styles.resultItem}>
          <Text style={styles.resultLabel}>Method Used:</Text>
          <Text style={styles.resultValue}>{result.method} difference</Text>
        </View>

        <View style={styles.resultItem}>
          <Text style={styles.resultLabel}>Step Size:</Text>
          <Text style={styles.resultValue}>{result.step_size}</Text>
        </View>
      </View>
    );
  };

  const renderExamplesModal = () => (
    <Modal
      visible={showExamples}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowExamples(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Function Examples</Text>
          
          <ScrollView style={styles.examplesList}>
            <Text style={styles.exampleCategory}>Examples:</Text>
            {functionExamples.map((example, index) => (
              <TouchableOpacity
                key={index}
                style={styles.exampleItem}
                onPress={() => insertExample(example)}
              >
                <Text style={styles.exampleText}>{example}</Text>
              </TouchableOpacity>
            ))}
            
            <Text style={styles.exampleCategory}>Supported Functions:</Text>
            <Text style={styles.supportedText}>
              • Basic: +, -, *, /, ^{'\n'}
              • Trigonometric: sin(x), cos(x), tan(x){'\n'}
              • Exponential: exp(x), e^x{'\n'}
              • Logarithmic: ln(x), log(x){'\n'}
              • Other: sqrt(x){'\n'}
              • Constants: pi, e{'\n'}
              • Chain Rule: sin(x²), ln(x²+1), etc.{'\n'}
              • Product Rule: x*sin(x), x²*cos(x), etc.{'\n'}
              • Quotient Rule: x/(x+1), sin(x)/cos(x), etc.
            </Text>
          </ScrollView>
          
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowExamples(false)}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Numerical Differentiation</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Function f(x):</Text>
          <View style={styles.functionInputRow}>
            <TextInput
              style={[styles.input, styles.functionInput]}
              value={functionInput}
              onChangeText={setFunctionInput}
              placeholder="Enter function (e.g., x^2 + 3*x + 2)"
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              style={styles.exampleButton}
              onPress={() => setShowExamples(true)}
            >
              <Text style={styles.exampleButtonText}>f(x)</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Point (x):</Text>
          <TextInput
            style={styles.input}
            value={pointValue}
            onChangeText={setPointValue}
            placeholder="Enter point to evaluate derivative"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Step Size (h):</Text>
          <TextInput
            style={styles.input}
            value={stepSize}
            onChangeText={setStepSize}
            placeholder="Enter step size (default: 0.0001)"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        {renderDerivativeExpression()}

        {renderMethodSelector()}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.calculateButton]}
            onPress={calculateDerivative}
            disabled={isCalculating}
          >
            {isCalculating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Calculate Derivative</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.clearButton]}
            onPress={clearAll}
            disabled={isCalculating}
          >
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        {renderResult()}
        {renderExamplesModal()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 15,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  statusIndicator: {
    padding: 8,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
    backgroundColor: '#4CAF50',
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  functionInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#333',
  },
  functionInput: {
    flex: 1,
    marginRight: 8,
  },
  exampleButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exampleButtonText: {
    fontSize: 18,
    fontStyle: 'italic'
  },
  derivativeContainer: {
    marginBottom: 20,
  },
  derivativeDisplay: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 15,
    backgroundColor: '#f8f9fa',
    minHeight: 50,
    justifyContent: 'center',
  },
  derivativeText: {
    fontSize: 16,
    color: '#333',
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  methodContainer: {
    marginBottom: 20,
  },
  methodOption: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  selectedMethod: {
    borderColor: '#2196F3',
    backgroundColor: '#e3f2fd',
  },
  methodText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  selectedMethodText: {
    color: '#2196F3',
  },
  methodDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  calculateButton: {
    backgroundColor: '#4CAF50',
  },
  clearButton: {
    backgroundColor: '#f44336',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingVertical: 5,
  },
  resultLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  resultValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'right',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  examplesList: {
    maxHeight: 400,
  },
  exampleCategory: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
    color: '#333',
  },
  exampleItem: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'monospace',
  },
  supportedText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  closeButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Differentiation;

















































// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
//   Modal,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const Differentiation = () => {
//   const [functionInput, setFunctionInput] = useState('x^2 + 3*x + 2');
//   const [pointValue, setPointValue] = useState('1');
//   const [stepSize, setStepSize] = useState('0.0001');
//   const [method, setMethod] = useState('central');
//   const [result, setResult] = useState(null);
//   const [isCalculating, setIsCalculating] = useState(false);
//   const [showExamples, setShowExamples] = useState(false);
//   const [derivativeExpression, setDerivativeExpression] = useState('');

//   const methods = [
//     { value: 'central', label: 'Central Difference', description: 'Most accurate' },
//     { value: 'forward', label: 'Forward Difference', description: 'Good for right boundary' },
//     { value: 'backward', label: 'Backward Difference', description: 'Good for left boundary' }
//   ];

//   const functionExamples = [
//     'x^2 + 3*x + 2',
//     'sin(x)',
//     'cos(x)',
//     'tan(x)',
//     'exp(x)',
//     'ln(x)',
//     'sqrt(x)',
//     'x^3 - 2*x^2 + x - 1',
//     '2*x^4 + 3*x^3 - x^2 + 5',
//     'sin(x) + cos(x)',
//     'x*exp(x)',
//     'ln(x)/x'
//   ];

//   // Calculate derivative expression when function input changes
//   useEffect(() => {
//     if (functionInput.trim()) {
//       const derivative = calculateSymbolicDerivative(functionInput);
//       setDerivativeExpression(derivative);
//     } else {
//       setDerivativeExpression('');
//     }
//   }, [functionInput]);

//   // Symbolic derivative calculator
//   const calculateSymbolicDerivative = (func) => {
//     try {
//       let f = func.toLowerCase().trim();
      
//       // Handle constants (numbers only)
//       if (/^\d+(\.\d+)?$/.test(f)) {
//         return '0';
//       }
      
//       // Handle simple x
//       if (f === 'x') {
//         return '1';
//       }
      
//       // Handle coefficients with x (like 3*x, -2*x)
//       let match = f.match(/^([+-]?\d*\.?\d*)\*?x$/);
//       if (match) {
//         const coeff = match[1] === '' || match[1] === '+' ? '1' : 
//                      match[1] === '-' ? '-1' : match[1];
//         return coeff === '1' ? '1' : coeff === '-1' ? '-1' : coeff;
//       }
      
//       // Handle powers of x (x^n)
//       match = f.match(/^([+-]?\d*\.?\d*)\*?x\^([+-]?\d+\.?\d*)$/);
//       if (match) {
//         const coeff = match[1] === '' || match[1] === '+' ? '1' : 
//                      match[1] === '-' ? '-1' : match[1];
//         const power = parseFloat(match[2]);
        
//         if (power === 0) return '0';
//         if (power === 1) return coeff === '1' ? '1' : coeff === '-1' ? '-1' : coeff;
        
//         const newCoeff = coeff === '1' ? power : 
//                         coeff === '-1' ? -power : 
//                         parseFloat(coeff) * power;
//         const newPower = power - 1;
        
//         if (newPower === 0) return newCoeff.toString();
//         if (newPower === 1) return newCoeff === 1 ? 'x' : newCoeff === -1 ? '-x' : `${newCoeff}*x`;
//         return `${newCoeff}*x^${newPower}`;
//       }
      
//       // Handle basic trigonometric functions
//       if (f === 'sin(x)') return 'cos(x)';
//       if (f === 'cos(x)') return '-sin(x)';
//       if (f === 'tan(x)') return 'sec²(x)';
      
//       // Handle exponential and logarithmic functions
//       if (f === 'exp(x)' || f === 'e^x') return 'exp(x)';
//       if (f === 'ln(x)') return '1/x';
//       if (f === 'log(x)') return '1/(x*ln(10))';
//       if (f === 'sqrt(x)') return '1/(2*sqrt(x))';
      
//       // Handle polynomial expressions (sum/difference of terms)
//       if (f.includes('+') || (f.includes('-') && f.indexOf('-') > 0)) {
//         const terms = f.split(/(?=[+-])/).filter(term => term.trim() !== '');
//         const derivativeTerms = terms.map(term => {
//           const cleanTerm = term.replace(/^\+/, '').trim();
//           return calculateSymbolicDerivative(cleanTerm);
//         }).filter(term => term !== '0');
        
//         if (derivativeTerms.length === 0) return '0';
//         if (derivativeTerms.length === 1) return derivativeTerms[0];
        
//         return derivativeTerms.join(' + ').replace(/\+ -/g, ' - ');
//       }
      
//       // For complex expressions, return general form
//       return `d/dx[${func}]`;
      
//     } catch (error) {
//       return `d/dx[${func}]`;
//     }
//   };

//   // Function evaluator for numerical computation
//   const evaluateFunction = (func, x) => {
//     try {
//       // Replace mathematical functions and constants
//       let expression = func
//         .replace(/\^/g, '**')
//         .replace(/sin/g, 'Math.sin')
//         .replace(/cos/g, 'Math.cos')
//         .replace(/tan/g, 'Math.tan')
//         .replace(/exp/g, 'Math.exp')
//         .replace(/ln/g, 'Math.log')
//         .replace(/log/g, 'Math.log10')
//         .replace(/sqrt/g, 'Math.sqrt')
//         .replace(/pi/g, 'Math.PI')
//         .replace(/e(?![a-z])/g, 'Math.E')
//         .replace(/x/g, x.toString());
      
//       // Evaluate the expression
//       return Function('"use strict"; return (' + expression + ')')();
//     } catch (error) {
//       throw new Error('Invalid function');
//     }
//   };

//   // Numerical differentiation
//   const calculateNumericalDerivative = (func, point, stepSize, method) => {
//     const h = parseFloat(stepSize);
//     const x = parseFloat(point);
    
//     try {
//       const f_x = evaluateFunction(func, x);
//       let derivative;
      
//       switch (method) {
//         case 'forward':
//           const f_x_plus_h = evaluateFunction(func, x + h);
//           derivative = (f_x_plus_h - f_x) / h;
//           break;
          
//         case 'backward':
//           const f_x_minus_h = evaluateFunction(func, x - h);
//           derivative = (f_x - f_x_minus_h) / h;
//           break;
          
//         case 'central':
//         default:
//           const f_x_plus_h_central = evaluateFunction(func, x + h);
//           const f_x_minus_h_central = evaluateFunction(func, x - h);
//           derivative = (f_x_plus_h_central - f_x_minus_h_central) / (2 * h);
//           break;
//       }
      
//       return {
//         function_value: f_x,
//         derivative: derivative,
//         derivative_expression: derivativeExpression,
//         point: x,
//         step_size: h,
//         method: method
//       };
//     } catch (error) {
//       throw new Error('Error evaluating function: ' + error.message);
//     }
//   };

//   const calculateDerivative = async () => {
//     if (!functionInput.trim() || !pointValue.trim() || !stepSize.trim()) {
//       Alert.alert('Error', 'Please fill in all fields');
//       return;
//     }

//     setIsCalculating(true);
//     setResult(null);

//     try {
//       // Simulate some processing time
//       await new Promise(resolve => setTimeout(resolve, 500));
      
//       const result = calculateNumericalDerivative(
//         functionInput,
//         pointValue,
//         stepSize,
//         method
//       );
      
//       setResult(result);
//     } catch (error) {
//       Alert.alert('Error', error.message);
//     } finally {
//       setIsCalculating(false);
//     }
//   };

//   const clearAll = () => {
//     setFunctionInput('x^2 + 3*x + 2');
//     setPointValue('1');
//     setStepSize('0.0001');
//     setMethod('central');
//     setResult(null);
//   };

//   const insertExample = (example) => {
//     setFunctionInput(example);
//     setShowExamples(false);
//   };

//   const renderMethodSelector = () => (
//     <View style={styles.methodContainer}>
//       <Text style={styles.label}>Differentiation Method:</Text>
//       {methods.map((methodOption) => (
//         <TouchableOpacity
//           key={methodOption.value}
//           style={[
//             styles.methodOption,
//             method === methodOption.value && styles.selectedMethod
//           ]}
//           onPress={() => setMethod(methodOption.value)}
//         >
//           <Text style={[
//             styles.methodText,
//             method === methodOption.value && styles.selectedMethodText
//           ]}>
//             {methodOption.label}
//           </Text>
//           <Text style={styles.methodDescription}>
//             {methodOption.description}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );

//   const renderDerivativeExpression = () => (
//     <View style={styles.derivativeContainer}>
//       <Text style={styles.label}>Derivative f'(x):</Text>
//       <View style={styles.derivativeDisplay}>
//         <Text style={styles.derivativeText}>
//           {derivativeExpression || 'Enter a function to see its derivative'}
//         </Text>
//       </View>
//     </View>
//   );

//   const renderResult = () => {
//     if (!result) return null;

//     return (
//       <View style={styles.resultContainer}>
//         <Text style={styles.resultTitle}>Results</Text>

//         <View style={styles.resultItem}>
//           <Text style={styles.resultLabel}>Function Value f({result.point}):</Text>
//           <Text style={styles.resultValue}>{result.function_value.toFixed(6)}</Text>
//         </View>

//         <View style={styles.resultItem}>
//           <Text style={styles.resultLabel}>Derivative Expression:</Text>
//           <Text style={styles.resultValue}>{result.derivative_expression}</Text>
//         </View>

//         <View style={styles.resultItem}>
//           <Text style={styles.resultLabel}>Numerical Derivative f'({result.point}):</Text>
//           <Text style={styles.resultValue}>{result.derivative.toFixed(6)}</Text>
//         </View>

//         <View style={styles.resultItem}>
//           <Text style={styles.resultLabel}>Method Used:</Text>
//           <Text style={styles.resultValue}>{result.method} difference</Text>
//         </View>

//         <View style={styles.resultItem}>
//           <Text style={styles.resultLabel}>Step Size:</Text>
//           <Text style={styles.resultValue}>{result.step_size}</Text>
//         </View>
//       </View>
//     );
//   };

//   const renderExamplesModal = () => (
//     <Modal
//       visible={showExamples}
//       animationType="slide"
//       transparent={true}
//       onRequestClose={() => setShowExamples(false)}
//     >
//       <View style={styles.modalContainer}>
//         <View style={styles.modalContent}>
//           <Text style={styles.modalTitle}>Function Examples</Text>
          
//           <ScrollView style={styles.examplesList}>
//             <Text style={styles.exampleCategory}>Examples:</Text>
//             {functionExamples.map((example, index) => (
//               <TouchableOpacity
//                 key={index}
//                 style={styles.exampleItem}
//                 onPress={() => insertExample(example)}
//               >
//                 <Text style={styles.exampleText}>{example}</Text>
//               </TouchableOpacity>
//             ))}
            
//             <Text style={styles.exampleCategory}>Supported Functions:</Text>
//             <Text style={styles.supportedText}>
//               • Basic: +, -, *, /, ^{'\n'}
//               • Trigonometric: sin(x), cos(x), tan(x){'\n'}
//               • Exponential: exp(x), e^x{'\n'}
//               • Logarithmic: ln(x), log(x){'\n'}
//               • Other: sqrt(x){'\n'}
//               • Constants: pi, e
//             </Text>
//           </ScrollView>
          
//           <TouchableOpacity
//             style={styles.closeButton}
//             onPress={() => setShowExamples(false)}
//           >
//             <Text style={styles.closeButtonText}>Close</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </Modal>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContent}>
//         <Text style={styles.title}>Numerical Differentiation</Text>
//         <View style={styles.inputContainer}>
//           <Text style={styles.label}>Function f(x):</Text>
//           <View style={styles.functionInputRow}>
//             <TextInput
//               style={[styles.input, styles.functionInput]}
//               value={functionInput}
//               onChangeText={setFunctionInput}
//               placeholder="Enter function (e.g., x^2 + 3*x + 2)"
//               placeholderTextColor="#999"
//             />
//             <TouchableOpacity
//               style={styles.exampleButton}
//               onPress={() => setShowExamples(true)}
//             >
//               <Text style={styles.exampleButtonText}>f(x)</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         <View style={styles.inputContainer}>
//           <Text style={styles.label}>Point (x):</Text>
//           <TextInput
//             style={styles.input}
//             value={pointValue}
//             onChangeText={setPointValue}
//             placeholder="Enter point to evaluate derivative"
//             placeholderTextColor="#999"
//             keyboardType="numeric"
//           />
//         </View>

//         <View style={styles.inputContainer}>
//           <Text style={styles.label}>Step Size (h):</Text>
//           <TextInput
//             style={styles.input}
//             value={stepSize}
//             onChangeText={setStepSize}
//             placeholder="Enter step size (default: 0.0001)"
//             placeholderTextColor="#999"
//             keyboardType="numeric"
//           />
//         </View>

//         {renderDerivativeExpression()}

//         {renderMethodSelector()}

//         <View style={styles.buttonContainer}>
//           <TouchableOpacity
//             style={[styles.button, styles.calculateButton]}
//             onPress={calculateDerivative}
//             disabled={isCalculating}
//           >
//             {isCalculating ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.buttonText}>Calculate Derivative</Text>
//             )}
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.button, styles.clearButton]}
//             onPress={clearAll}
//             disabled={isCalculating}
//           >
//             <Text style={styles.clearButtonText}>Clear All</Text>
//           </TouchableOpacity>
//         </View>

//         {renderResult()}
//         {renderExamplesModal()}
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//   },
//   scrollContent: {
//     padding: 15,
//     paddingBottom: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     textAlign: 'center',
//     marginBottom: 20,
//     color: '#333',
//   },
//   statusIndicator: {
//     padding: 8,
//     borderRadius: 8,
//     marginBottom: 20,
//     alignItems: 'center',
//     backgroundColor: '#4CAF50',
//   },
//   statusText: {
//     color: '#fff',
//     fontWeight: 'bold',
//     fontSize: 12,
//   },
//   inputContainer: {
//     marginBottom: 20,
//   },
//   label: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginBottom: 8,
//     color: '#333',
//   },
//   functionInputRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     padding: 12,
//     fontSize: 16,
//     backgroundColor: '#fff',
//     color: '#333',
//   },
//   functionInput: {
//     flex: 1,
//     marginRight: 8,
//   },
//   exampleButton: {
//     backgroundColor: '#2196F3',
//     padding: 12,
//     borderRadius: 8,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   exampleButtonText: {
//     fontSize: 18,
//     fontStyle: 'italic'
//   },
//   derivativeContainer: {
//     marginBottom: 20,
//   },
//   derivativeDisplay: {
//     borderWidth: 1,
//     borderColor: '#e0e0e0',
//     borderRadius: 8,
//     padding: 15,
//     backgroundColor: '#f8f9fa',
//     minHeight: 50,
//     justifyContent: 'center',
//   },
//   derivativeText: {
//     fontSize: 16,
//     color: '#333',
//     fontFamily: 'monospace',
//     textAlign: 'center',
//   },
//   methodContainer: {
//     marginBottom: 20,
//   },
//   methodOption: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 8,
//     backgroundColor: '#fff',
//   },
//   selectedMethod: {
//     borderColor: '#2196F3',
//     backgroundColor: '#e3f2fd',
//   },
//   methodText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//   },
//   selectedMethodText: {
//     color: '#2196F3',
//   },
//   methodDescription: {
//     fontSize: 12,
//     color: '#666',
//     marginTop: 2,
//   },
//   buttonContainer: {
//     marginBottom: 20,
//   },
//   button: {
//     padding: 15,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   calculateButton: {
//     backgroundColor: '#4CAF50',
//   },
//   clearButton: {
//     backgroundColor: '#f44336',
//   },
//   buttonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   clearButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   resultContainer: {
//     backgroundColor: '#fff',
//     borderRadius: 8,
//     padding: 20,
//     marginTop: 10,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   resultTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 15,
//     color: '#333',
//     textAlign: 'center',
//   },
//   resultItem: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 10,
//     paddingVertical: 5,
//   },
//   resultLabel: {
//     fontSize: 14,
//     color: '#666',
//     flex: 1,
//   },
//   resultValue: {
//     fontSize: 14,
//     fontWeight: 'bold',
//     color: '#333',
//     textAlign: 'right',
//   },
//   modalContainer: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContent: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 20,
//     width: '90%',
//     maxHeight: '80%',
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 15,
//     textAlign: 'center',
//     color: '#333',
//   },
//   examplesList: {
//     maxHeight: 400,
//   },
//   exampleCategory: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginTop: 15,
//     marginBottom: 10,
//     color: '#333',
//   },
//   exampleItem: {
//     backgroundColor: '#f0f0f0',
//     padding: 12,
//     borderRadius: 8,
//     marginBottom: 8,
//   },
//   exampleText: {
//     fontSize: 14,
//     color: '#333',
//     fontFamily: 'monospace',
//   },
//   supportedText: {
//     fontSize: 12,
//     color: '#666',
//     lineHeight: 18,
//   },
//   closeButton: {
//     backgroundColor: '#2196F3',
//     padding: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginTop: 15,
//   },
//   closeButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
// });

// export default Differentiation;