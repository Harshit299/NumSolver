// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
//   Alert,
//   SafeAreaView,
//   ActivityIndicator,
//   Modal,
//   Switch,
// } from 'react-native';

// const API_BASE_URL = 'http://192.168.9.195:5000'; // Replace with your backend URL

// const Integration = () => {
//   const [functionInput, setFunctionInput] = useState('x^2');
//   const [isDefinite, setIsDefinite] = useState(false);
//   const [lowerLimit, setLowerLimit] = useState('0');
//   const [upperLimit, setUpperLimit] = useState('1');
//   const [result, setResult] = useState(null);
//   const [isCalculating, setIsCalculating] = useState(false);
//   const [showExamples, setShowExamples] = useState(false);
//   const [supportedFunctions, setSupportedFunctions] = useState(null);
//   const [apiStatus, setApiStatus] = useState('unknown');
//   const [showMethods, setShowMethods] = useState(false);
//   const [integrationMethods, setIntegrationMethods] = useState(null);

//   // Check API health on component mount
//   useEffect(() => {
//     checkApiHealth();
//     loadSupportedFunctions();
//     loadIntegrationMethods();
//   }, []);

//   const checkApiHealth = async () => {
//     try {
//       const response = await fetch(`${API_BASE_URL}/health`);
//       if (response.ok) {
//         setApiStatus('healthy');
//       } else {
//         setApiStatus('error');
//       }
//     } catch (error) {
//       setApiStatus('error');
//       console.log('API health check failed:', error);
//     }
//   };

//   const loadSupportedFunctions = async () => {
//     try {
//       const response = await fetch(`${API_BASE_URL}/supported-functions`);
//       if (response.ok) {
//         const data = await response.json();
//         setSupportedFunctions(data);
//       }
//     } catch (error) {
//       console.log('Failed to load supported functions:', error);
//     }
//   };

//   const loadIntegrationMethods = async () => {
//     try {
//       const response = await fetch(`${API_BASE_URL}/integration-methods`);
//       if (response.ok) {
//         const data = await response.json();
//         setIntegrationMethods(data);
//       }
//     } catch (error) {
//       console.log('Failed to load integration methods:', error);
//     }
//   };

//   const calculateIntegral = async () => {
//     if (!functionInput.trim()) {
//       Alert.alert('Error', 'Please enter a function');
//       return;
//     }

//     if (isDefinite && (!lowerLimit.trim() || !upperLimit.trim())) {
//       Alert.alert('Error', 'Please enter both lower and upper limits for definite integration');
//       return;
//     }

//     if (apiStatus !== 'healthy') {
//       Alert.alert('Error', 'Backend API is not available. Please check your connection.');
//       return;
//     }

//     setIsCalculating(true);
//     setResult(null);

//     try {
//       let endpoint, requestBody;

//       if (isDefinite) {
//         endpoint = `${API_BASE_URL}/definite-integration`;
//         requestBody = {
//           function: functionInput,
//           lower_limit: parseFloat(lowerLimit),
//           upper_limit: parseFloat(upperLimit)
//         };
//       } else {
//         endpoint = `${API_BASE_URL}/indefinite-integration`;
//         requestBody = {
//           function: functionInput
//         };
//       }

//       const response = await fetch(endpoint, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(requestBody),
//       });

//       const data = await response.json();

//       if (response.ok) {
//         setResult(data);
//       } else {
//         Alert.alert('Error', data.detail || 'Failed to calculate integral');
//       }
//     } catch (error) {
//       Alert.alert('Error', 'Network error. Please check your connection and try again.');
//       console.log('Calculation error:', error);
//     } finally {
//       setIsCalculating(false);
//     }
//   };

//   const clearAll = () => {
//     setFunctionInput('x^2');
//     setLowerLimit('0');
//     setUpperLimit('1');
//     setIsDefinite(false);
//     setResult(null);
//   };

//   const insertExample = (example) => {
//     if (typeof example === 'string') {
//       setFunctionInput(example);
//     } else {
//       setFunctionInput(example.function);
//       setLowerLimit(example.lower.toString());
//       setUpperLimit(example.upper.toString());
//       setIsDefinite(true);
//     }
//     setShowExamples(false);
//   };

//   const renderIntegrationTypeSelector = () => (
//     <View style={styles.typeContainer}>
//       <Text style={styles.label}>Integration Type:</Text>
//       <View style={styles.switchContainer}>
//         <Text style={[styles.switchLabel, !isDefinite && styles.activeSwitch]}>
//           Indefinite (∫f(x)dx)
//         </Text>
//         <Switch
//           value={isDefinite}
//           onValueChange={setIsDefinite}
//           trackColor={{ false: '#81b0ff', true: '#81b0ff' }}
//           thumbColor={isDefinite ? '#f5dd4b' : '#f4f3f4'}
//         />
//         <Text style={[styles.switchLabel, isDefinite && styles.activeSwitch]}>
//           Definite (∫[a,b]f(x)dx)
//         </Text>
//       </View>
//       <Text style={styles.typeDescription}>
//         {isDefinite 
//           ? 'Calculates numerical value of integral between limits'
//           : 'Finds symbolic antiderivative + C'
//         }
//       </Text>
//     </View>
//   );

//   const renderLimitsInput = () => {
//     if (!isDefinite) return null;

//     return (
//       <View style={styles.limitsContainer}>
//         <Text style={styles.label}>Integration Limits:</Text>
//         <View style={styles.limitsRow}>
//           <View style={styles.limitInput}>
//             <Text style={styles.limitLabel}>Lower (a):</Text>
//             <TextInput
//               style={styles.input}
//               value={lowerLimit}
//               onChangeText={setLowerLimit}
//               placeholder="0"
//               placeholderTextColor="#999"
//               keyboardType="numeric"
//             />
//           </View>
//           <View style={styles.limitInput}>
//             <Text style={styles.limitLabel}>Upper (b):</Text>
//             <TextInput
//               style={styles.input}
//               value={upperLimit}
//               onChangeText={setUpperLimit}
//               placeholder="1"
//               placeholderTextColor="#999"
//               keyboardType="numeric"
//             />
//           </View>
//         </View>
//       </View>
//     );
//   };

//   const renderResult = () => {
//     if (!result) return null;

//     return (
//       <View style={styles.resultContainer}>
//         <Text style={styles.resultTitle}>
//           {isDefinite ? 'Definite Integral Result' : 'Indefinite Integral Result'}
//         </Text>
        
//         <View style={styles.resultItem}>
//           <Text style={styles.resultLabel}>Original Function:</Text>
//           <Text style={styles.resultValue}>{result.original_function}</Text>
//         </View>

//         {result.interpreted_function && (
//           <View style={styles.resultItem}>
//             <Text style={styles.resultLabel}>Interpreted as:</Text>
//             <Text style={styles.resultValue}>{result.interpreted_function}</Text>
//           </View>
//         )}

//         {isDefinite ? (
//           <>
//             <View style={styles.resultItem}>
//               <Text style={styles.resultLabel}>
//                 ∫[{result.lower_limit} to {result.upper_limit}] f(x) dx =
//               </Text>
//               <Text style={styles.resultValue}>{result.integral_value.toFixed(6)}</Text>
//             </View>
//             <View style={styles.resultItem}>
//               <Text style={styles.resultLabel}>Error Estimate:</Text>
//               <Text style={styles.resultValue}>± {result.error_estimate.toExponential(2)}</Text>
//             </View>
//           </>
//         ) : (
//           <View style={styles.resultItem}>
//             <Text style={styles.resultLabel}>∫ f(x) dx =</Text>
//             <Text style={styles.resultValue}>{result.integral}</Text>
//           </View>
//         )}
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
          
//           {supportedFunctions && (
//             <ScrollView style={styles.examplesList}>
//               <Text style={styles.exampleCategory}>Indefinite Integration Examples:</Text>
//               {supportedFunctions.indefinite_examples.map((example, index) => (
//                 <TouchableOpacity
//                   key={`indef-${index}`}
//                   style={styles.exampleItem}
//                   onPress={() => insertExample(example)}
//                 >
//                   <Text style={styles.exampleText}>∫ {example} dx</Text>
//                 </TouchableOpacity>
//               ))}
              
//               <Text style={styles.exampleCategory}>Definite Integration Examples:</Text>
//               {supportedFunctions.definite_examples.map((example, index) => (
//                 <TouchableOpacity
//                   key={`def-${index}`}
//                   style={styles.exampleItem}
//                   onPress={() => insertExample(example)}
//                 >
//                   <Text style={styles.exampleText}>
//                     ∫[{example.lower} to {example.upper}] {example.function} dx
//                   </Text>
//                   <Text style={styles.exampleDescription}>{example.description}</Text>
//                 </TouchableOpacity>
//               ))}
              
//               <Text style={styles.exampleCategory}>Notation Help:</Text>
//               <View style={styles.notationHelp}>
//                 <Text style={styles.supportedText}>
//                   • Power: x^2 or x**2{'\n'}
//                   • Natural log: ln(x){'\n'}
//                   • Common log: log(x){'\n'}
//                   • Euler's number: e{'\n'}
//                   • Pi: pi{'\n'}
//                   • Multiplication: 2*x, x*sin(x)
//                 </Text>
//               </View>
//             </ScrollView>
//           )}
          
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

//   const renderMethodsModal = () => (
//     <Modal
//       visible={showMethods}
//       animationType="slide"
//       transparent={true}
//       onRequestClose={() => setShowMethods(false)}
//     >
//       <View style={styles.modalContainer}>
//         <View style={styles.modalContent}>
//           <Text style={styles.modalTitle}>Integration Methods</Text>
          
//           {integrationMethods && (
//             <ScrollView style={styles.methodsList}>
//               <View style={styles.methodSection}>
//                 <Text style={styles.methodTitle}>Indefinite Integration</Text>
//                 <Text style={styles.methodSubtitle}>
//                   {integrationMethods.indefinite.method}
//                 </Text>
//                 <Text style={styles.methodText}>
//                   {integrationMethods.indefinite.description}
//                 </Text>
//                 <Text style={styles.methodDetail}>
//                   Library: {integrationMethods.indefinite.library}
//                 </Text>
//                 <Text style={styles.methodDetail}>
//                   Output: {integrationMethods.indefinite.output}
//                 </Text>
//               </View>

//               <View style={styles.methodSection}>
//                 <Text style={styles.methodTitle}>Definite Integration</Text>
//                 <Text style={styles.methodSubtitle}>
//                   {integrationMethods.definite.method}
//                 </Text>
//                 <Text style={styles.methodText}>
//                   {integrationMethods.definite.description}
//                 </Text>
//                 <Text style={styles.methodDetail}>
//                   Library: {integrationMethods.definite.library}
//                 </Text>
//                 <Text style={styles.methodDetail}>
//                   Accuracy: {integrationMethods.definite.accuracy}
//                 </Text>
//               </View>
//             </ScrollView>
//           )}
          
//           <TouchableOpacity
//             style={styles.closeButton}
//             onPress={() => setShowMethods(false)}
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
//         <Text style={styles.title}>Numerical Integration</Text>
        
//         {/* API Status Indicator */}
//         <View style={[styles.statusIndicator, { backgroundColor: apiStatus === 'healthy' ? '#4CAF50' : '#F44336' }]}>
//           <Text style={styles.statusText}>
//             API Status: {apiStatus === 'healthy' ? 'Connected' : 'Disconnected'}
//           </Text>
//         </View>

//         {/* Integration Type Selector */}
//         {renderIntegrationTypeSelector()}

//         {/* Function Input */}
//         <View style={styles.inputContainer}>
//           <Text style={styles.label}>Function f(x):</Text>
//           <View style={styles.functionInputRow}>
//             <TextInput
//               style={[styles.input, styles.functionInput]}
//               value={functionInput}
//               onChangeText={setFunctionInput}
//               placeholder="Enter function (e.g., x^2, sin(x), exp(x))"
//               placeholderTextColor="#999"
//             />
//             <TouchableOpacity
//               style={styles.exampleButton}
//               onPress={() => setShowExamples(true)}
//             >
//               <Text style={styles.exampleButtonText}>📚</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* Limits Input (only for definite integration) */}
//         {renderLimitsInput()}

//         {/* Buttons */}
//         <View style={styles.buttonContainer}>
//           <TouchableOpacity
//             style={[styles.button, styles.calculateButton]}
//             onPress={calculateIntegral}
//             disabled={isCalculating || apiStatus !== 'healthy'}
//           >
//             {isCalculating ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.buttonText}>
//                 Calculate {isDefinite ? 'Definite' : 'Indefinite'} Integral
//               </Text>
//             )}
//           </TouchableOpacity>

//           <View style={styles.secondaryButtons}>
//             <TouchableOpacity
//               style={[styles.button, styles.methodsButton]}
//               onPress={() => setShowMethods(true)}
//               disabled={isCalculating}
//             >
//               <Text style={styles.methodsButtonText}>Methods Info</Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={[styles.button, styles.clearButton]}
//               onPress={clearAll}
//               disabled={isCalculating}
//             >
//               <Text style={styles.clearButtonText}>Clear All</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* Results */}
//         {renderResult()}

//         {/* Examples Modal */}
//         {renderExamplesModal()}

//         {/* Methods Modal */}
//         {renderMethodsModal()}
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// export default Integration;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//   },
//   scrollContent: {
//     padding: 20,
//     paddingBottom: 40,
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
//   },
//   statusText: {
//     color: '#fff',
//     fontWeight: 'bold',
//     fontSize: 12,
//   },
//   typeContainer: {
//     marginBottom: 20,
//     backgroundColor: '#fff',
//     borderRadius: 8,
//     padding: 15,
//   },
//   switchContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginTop: 10,
//   },
//   switchLabel: {
//     fontSize: 14,
//     color: '#666',
//     flex: 1,
//     textAlign: 'center',
//   },
//   activeSwitch: {
//     color: '#2196F3',
//     fontWeight: 'bold',
//   },
//   typeDescription: {
//     fontSize: 12,
//     color: '#888',
//     textAlign: 'center',
//     marginTop: 8,
//     fontStyle: 'italic',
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
//   },
//   limitsContainer: {
//     marginBottom: 20,
//   },
//   limitsRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   limitInput: {
//     flex: 0.48,
//   },
//   limitLabel: {
//     fontSize: 14,
//     fontWeight: '500',
//     marginBottom: 5,
//     color: '#666',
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
//   secondaryButtons: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   methodsButton: {
//     backgroundColor: '#FF9800',
//     flex: 0.48,
//   },
//   clearButton: {
//     backgroundColor: 'transparent',
//     borderWidth: 1,
//     borderColor: '#FF5722',
//     flex: 0.48,
//   },
//   buttonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   methodsButtonText: {
//     color: '#fff',
//     fontSize: 14,
//     fontWeight: 'bold',
//   },
//   clearButtonText: {
//     color: '#FF5722',
//     fontSize: 14,
//   },
//   closeButtonText: {
//     fontSize: 16
//   }
// })



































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
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ToggleSwitch from 'toggle-switch-react-native';

const API_BASE_URL = 'http://192.168.121.195:5000'; // Replace with your backend URL

const Integration = () => {
  const [functionInput, setFunctionInput] = useState('x^2');
  const [isDefinite, setIsDefinite] = useState(false);
  const [lowerLimit, setLowerLimit] = useState('0');
  const [upperLimit, setUpperLimit] = useState('1');
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const [supportedFunctions, setSupportedFunctions] = useState({
    indefinite_examples: [
      'x^2', 'x^3', 'sin(x)', 'cos(x)', 'exp(x)', 'log(x)', 'sqrt(x)', '1/x'
    ],
    definite_examples: [
      { function: 'x^2', lower: 0, upper: 1, description: 'Simple polynomial' },
      { function: 'sin(x)', lower: 0, upper: 3.14159, description: 'Sine function over π' },
      { function: 'exp(x)', lower: 0, upper: 1, description: 'Exponential function' },
      { function: '1/x', lower: 1, upper: 2, description: 'Natural logarithm' }
    ]
  });
  const [apiStatus, setApiStatus] = useState('unknown');
  const [showMethods, setShowMethods] = useState(false);
  const [integrationMethods, setIntegrationMethods] = useState({
    indefinite: { 
      method: 'Symbolic Integration', 
      description: 'Uses symbolic mathematics to find analytical antiderivatives', 
      library: 'SymPy/Mathematical Libraries', 
      output: 'Symbolic expression + constant C' 
    },
    definite: { 
      method: 'Numerical Integration', 
      description: 'Uses adaptive quadrature methods for numerical approximation', 
      library: 'SciPy/NumPy', 
      accuracy: 'Machine precision with error estimates' 
    }
  });

  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      // Try multiple possible health endpoints
      const endpoints = ['/health', '/api/health', '/status', '/'];
      let healthCheckPassed = false;
      
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'GET',
            timeout: 5000,
          });
          if (response.ok) {
            setApiStatus('healthy');
            healthCheckPassed = true;
            break;
          }
        } catch (error) {
          console.log(`Health check failed for ${endpoint}:`, error);
        }
      }
      
      if (!healthCheckPassed) {
        setApiStatus('error');
      }
    } catch (error) {
      setApiStatus('error');
      console.log('API health check failed:', error);
    }
  };

  const calculateIntegral = async () => {
    if (!functionInput.trim()) {
      Alert.alert('Error', 'Please enter a function');
      return;
    }

    if (isDefinite && (!lowerLimit.trim() || !upperLimit.trim())) {
      Alert.alert('Error', 'Please enter both lower and upper limits');
      return;
    }

    // Validate numeric limits for definite integrals
    if (isDefinite) {
      const lower = parseFloat(lowerLimit);
      const upper = parseFloat(upperLimit);
      if (isNaN(lower) || isNaN(upper)) {
        Alert.alert('Error', 'Please enter valid numeric limits');
        return;
      }
      if (lower >= upper) {
        Alert.alert('Error', 'Upper limit must be greater than lower limit');
        return;
      }
    }

    setIsCalculating(true);
    setResult(null);

    try {
      // Try multiple possible API endpoints
      const possibleEndpoints = isDefinite 
        ? ['/integrate/definite', '/api/integrate/definite', '/definite-integration', '/definite']
        : ['/integrate/indefinite', '/api/integrate/indefinite', '/indefinite-integration', '/indefinite'];

      let success = false;
      let lastError = null;

      for (const endpoint of possibleEndpoints) {
        try {
          const requestBody = isDefinite
            ? {
                function: functionInput,
                lower_limit: parseFloat(lowerLimit),
                upper_limit: parseFloat(upperLimit),
              }
            : { function: functionInput };

          const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(requestBody),
            timeout: 30000, // 30 second timeout
          });

          const data = await response.json();

          if (response.ok) {
            // Format the result consistently
            const formattedResult = {
              original_function: functionInput,
              interpreted_function: data.interpreted_function || functionInput,
              ...(isDefinite ? {
                lower_limit: parseFloat(lowerLimit),
                upper_limit: parseFloat(upperLimit),
                integral_value: typeof data.result === 'number' ? data.result : data.integral_value || data.value,
                error_estimate: data.error_estimate || data.error || 0.0001
              } : {
                integral: data.result || data.integral || data.antiderivative || `∫${functionInput} dx`
              })
            };
            
            setResult(formattedResult);
            success = true;
            break;
          } else {
            lastError = data.detail || data.error || data.message || 'Unknown error';
          }
        } catch (error) {
          console.log(`Failed endpoint ${endpoint}:`, error);
          lastError = error.message;
        }
      }

      if (!success) {
        // Fallback: Use local calculation for simple cases
        const localResult = calculateLocalIntegral();
        if (localResult) {
          setResult(localResult);
        } else {
          Alert.alert('Error', lastError || 'Failed to calculate integral. Please check your function syntax.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please check your connection.');
      console.log('Calculation error:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  // Simple local calculation fallback for basic functions
  const calculateLocalIntegral = () => {
    const func = functionInput.trim();
    
    if (isDefinite) {
      const a = parseFloat(lowerLimit);
      const b = parseFloat(upperLimit);
      
      // Validate limits
      if (isNaN(a) || isNaN(b) || a >= b) {
        return null;
      }
      
      // Special handling for functions with potential issues
      if (func.includes('log(x)') || func.includes('ln(x)')) {
        if (a <= 0) {
          return {
            original_function: functionInput,
            interpreted_function: func,
            lower_limit: a,
            upper_limit: b,
            integral_value: 'Error: log(x) undefined for x ≤ 0',
            error_estimate: 'N/A'
          };
        }
      }
      
      // Simple numerical integration using trapezoidal rule
      const n = 1000; // number of subdivisions
      const h = (b - a) / n;
      let sum = 0;
      
      try {
        for (let i = 0; i <= n; i++) {
          const x = a + i * h;
          const y = evaluateFunction(func, x);
          if (i === 0 || i === n) {
            sum += y;
          } else {
            sum += 2 * y;
          }
        }
        sum *= h / 2;
        
        return {
          original_function: functionInput,
          interpreted_function: func,
          lower_limit: a,
          upper_limit: b,
          integral_value: sum,
          error_estimate: Math.abs(sum * 0.001) // rough error estimate
        };
      } catch (error) {
        console.log('Local integration error:', error.message);
        return {
          original_function: functionInput,
          interpreted_function: func,
          lower_limit: a,
          upper_limit: b,
          integral_value: `Error: ${error.message}`,
          error_estimate: 'N/A'
        };
      }
    } else {
      // Simple symbolic integration for basic functions
      const antiderivatives = {
        'x': 'x²/2 + C',
        'x^2': 'x³/3 + C',
        'x^3': 'x⁴/4 + C',
        'sin(x)': '-cos(x) + C',
        'cos(x)': 'sin(x) + C',
        'exp(x)': 'eˣ + C',
        '1/x': 'ln|x| + C',
        'log(x)': 'x·ln(x) - x + C',
        'ln(x)': 'x·ln(x) - x + C',
        '1': 'x + C'
      };
      
      const lowerFunc = func.toLowerCase();
      if (antiderivatives[lowerFunc]) {
        return {
          original_function: functionInput,
          interpreted_function: func,
          integral: antiderivatives[lowerFunc]
        };
      }
      
      // For complex functions, return a generic message
      return {
        original_function: functionInput,
        interpreted_function: func,
        integral: `∫(${func}) dx (requires symbolic computation)`
      };
    }
  };

  // Simple function evaluator for basic mathematical expressions
  const evaluateFunction = (func, x) => {
    try {
      // Replace common mathematical functions and operators
      let expression = func
        .replace(/\^/g, '**')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/exp\(/g, 'Math.exp(')
        .replace(/log\(/g, 'Math.log(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/abs\(/g, 'Math.abs(')
        .replace(/\bx\b/g, `(${x})`);
      
      // Handle special cases
      if (expression.includes('1/x') || expression.includes(`1/(${x})`)) {
        expression = expression.replace(/1\/x/g, `1/(${x})`);
      }
      
      // Validate the expression before evaluation
      if (!/^[0-9+\-*/().\s\w]*$/.test(expression.replace(/Math\.\w+/g, ''))) {
        throw new Error('Invalid characters in expression');
      }
      
      const result = eval(expression);
      
      // Check for invalid results
      if (isNaN(result) || !isFinite(result)) {
        throw new Error(`Invalid result: ${result}`);
      }
      
      return result;
    } catch (error) {
      throw new Error(`Cannot evaluate function "${func}" at x=${x}: ${error.message}`);
    }
  };

  const clearAll = () => {
    setFunctionInput('x^2');
    setLowerLimit('0');
    setUpperLimit('1');
    setIsDefinite(false);
    setResult(null);
  };

  const insertExample = (example) => {
    if (typeof example === 'string') {
      setFunctionInput(example);
      setIsDefinite(false);
    } else {
      setFunctionInput(example.function);
      setLowerLimit(example.lower.toString());
      setUpperLimit(example.upper.toString());
      setIsDefinite(true);
    }
    setShowExamples(false);
  };

  const renderIntegrationTypeSelector = () => (
    <View style={styles.typeContainer}>
      <Text style={styles.label}>Integration Type:</Text>
      <View style={styles.switchContainer}>
        <Text style={[styles.switchLabel, !isDefinite && styles.activeSwitch]}>
          Indefinite (∫f(x)dx)
        </Text>
        <ToggleSwitch
          isOn={isDefinite}
          onColor="green"
          offColor="red"
          size='medium'
          onToggle={isOn => setIsDefinite(isOn)}
        />

      
        {/* <Switch
          value={isDefinite}
          onValueChange={setIsDefinite}
          trackColor={{ false: '#81b0ff', true: '#81b0ff' }}
          thumbColor={isDefinite ? '#f5dd4b' : '#f4f3f4'}
        /> */}

        <Text style={[styles.switchLabel, isDefinite && styles.activeSwitch]}>
          Definite (∫[a,b]f(x)dx)
        </Text>
      </View>
      <Text style={styles.typeDescription}>
        {isDefinite
          ? 'Calculates numerical value of integral between limits'
          : 'Finds symbolic antiderivative + C'}
      </Text>
    </View>
  );

  const renderLimitsInput = () =>
    isDefinite && (
      <View style={styles.limitsContainer}>
        <Text style={styles.label}>Integration Limits:</Text>
        <View style={styles.limitsRow}>
          <View style={styles.limitInput}>
            <Text style={styles.limitLabel}>Lower (a):</Text>
            <TextInput
              style={styles.input}
              value={lowerLimit}
              onChangeText={setLowerLimit}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>
          <View style={styles.limitInput}>
            <Text style={styles.limitLabel}>Upper (b):</Text>
            <TextInput
              style={styles.input}
              value={upperLimit}
              onChangeText={setUpperLimit}
              keyboardType="numeric"
              placeholder="1"
            />
          </View>
        </View>
      </View>
    );

  const renderResult = () =>
    result && (
      <View style={styles.resultContainer}>
        <Text style={styles.resultTitle}>
          {isDefinite ? 'Definite Integral Result' : 'Indefinite Integral Result'}
        </Text>
        <Text style={styles.resultLabel}>Original Function:</Text>
        <Text style={styles.resultValue}>{result.original_function}</Text>

        {result.interpreted_function && result.interpreted_function !== result.original_function && (
          <>
            <Text style={styles.resultLabel}>Interpreted as:</Text>
            <Text style={styles.resultValue}>{result.interpreted_function}</Text>
          </>
        )}

        {isDefinite ? (
          <>
            <Text style={styles.resultLabel}>
              ∫[{result.lower_limit} to {result.upper_limit}] f(x) dx =
            </Text>
            <Text style={styles.resultValue}>
              {typeof result.integral_value === 'number' 
                ? result.integral_value.toFixed(6) 
                : String(result.integral_value)}
            </Text>
            {result.error_estimate && result.error_estimate !== 'N/A' && (
              <>
                <Text style={styles.resultLabel}>Error Estimate:</Text>
                <Text style={styles.resultValue}>
                  {typeof result.error_estimate === 'number' 
                      ? `± ${result.error_estimate.toExponential(2)}` 
                      : String(result.error_estimate)}
                </Text>
              </>
            )}
          </>
        ) : (
          <>
            <Text style={styles.resultLabel}>∫ f(x) dx =</Text>
            <Text style={styles.resultValue}>{String(result.integral)}</Text>
          </>
        )}
      </View>
    );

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
            <Text style={styles.exampleCategory}>Indefinite Integration Examples:</Text>
            {supportedFunctions?.indefinite_examples?.map((example, index) => (
              <TouchableOpacity
                key={`indef-${index}`}
                style={styles.exampleItem}
                onPress={() => insertExample(example)}
              >
                <Text style={styles.exampleText}>∫ {example} dx</Text>
              </TouchableOpacity>
            ))}
            <Text style={styles.exampleCategory}>Definite Integration Examples:</Text>
            {supportedFunctions?.definite_examples?.map((example, index) => (
              <TouchableOpacity
                key={`def-${index}`}
                style={styles.exampleItem}
                onPress={() => insertExample(example)}
              >
                <Text style={styles.exampleText}>
                  ∫[{example.lower} to {example.upper}] {example.function} dx
                </Text>
                <Text style={styles.exampleDescription}>{example.description}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.closeButton} onPress={() => setShowExamples(false)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderMethodsModal = () => (
    <Modal
      visible={showMethods}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowMethods(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Integration Methods</Text>
          <ScrollView style={styles.methodsList}>
            <Text style={styles.methodTitle}>Indefinite Integration</Text>
            <Text style={styles.methodSubtitle}>{integrationMethods?.indefinite?.method}</Text>
            <Text style={styles.methodText}>{integrationMethods?.indefinite?.description}</Text>
            <Text style={styles.methodDetail}>
              Library: {integrationMethods?.indefinite?.library}
            </Text>
            <Text style={styles.methodDetail}>
              Output: {integrationMethods?.indefinite?.output}
            </Text>

            <Text style={styles.methodTitle}>Definite Integration</Text>
            <Text style={styles.methodSubtitle}>{integrationMethods?.definite?.method}</Text>
            <Text style={styles.methodText}>{integrationMethods?.definite?.description}</Text>
            <Text style={styles.methodDetail}>
              Library: {integrationMethods?.definite?.library}
            </Text>
            <Text style={styles.methodDetail}>
              Accuracy: {integrationMethods?.definite?.accuracy}
            </Text>
          </ScrollView>
          <TouchableOpacity style={styles.closeButton} onPress={() => setShowMethods(false)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Numerical Integration</Text>

        {renderIntegrationTypeSelector()}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Function f(x):</Text>
          <View style={styles.functionInputRow}>
            <TextInput
              style={[styles.input, styles.functionInput]}
              value={functionInput}
              onChangeText={setFunctionInput}
              placeholder="Enter function (e.g., x^2, sin(x))"
              placeholderTextColor="#999"
            />
            <TouchableOpacity style={styles.exampleButton} onPress={() => setShowExamples(true)}>
              <Text style={styles.exampleButtonText}>f(x)</Text>
            </TouchableOpacity>
          </View>
        </View>
        {renderLimitsInput()}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.calculateButton]}
            onPress={calculateIntegral}
            disabled={isCalculating}
          >
            {isCalculating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                Calculate {isDefinite ? 'Definite' : 'Indefinite'} Integral
              </Text>
            )}
          </TouchableOpacity>
          <View style={styles.secondaryButtons}>
            <TouchableOpacity
              style={[styles.button, styles.methodsButton]}
              onPress={() => setShowMethods(true)}
              disabled={isCalculating}
            >
              <Text style={styles.methodsButtonText}>Methods Info</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.clearButton]}
              onPress={clearAll}
              disabled={isCalculating}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        </View>
        {renderResult()}
        {renderExamplesModal()}
        {renderMethodsModal()}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Integration;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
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
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  typeContainer: {
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  switchLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    textAlign: 'center',
  },
  activeSwitch: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  typeDescription: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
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
  limitsContainer: {
    marginBottom: 20,
  },
  limitsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  limitInput: {
    flex: 0.48,
  },
  limitLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
    color: '#666',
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
  secondaryButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  methodsButton: {
    backgroundColor: '#FF9800',
    flex: 0.48,
  },
  clearButton: {
    backgroundColor: '#f44336',
    // borderWidth: 1,
    // borderColor: '#FF5722',
    flex: 0.48,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  methodsButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  clearButtonText: {
    color: 'white',
    fontSize: 16,
  },
  resultContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 10,
    marginBottom: 5,
  },
  resultValue: {
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f8f8f8',
    padding: 10,
    borderRadius: 5,
    fontFamily: 'monospace',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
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
    color: '#2196F3',
  },
  exampleItem: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#333',
  },
  exampleDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  methodsList: {
    maxHeight: 400,
  },
  methodTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
    color: '#2196F3',
  },
  methodSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  methodText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  methodDetail: {
    fontSize: 13,
    color: '#888',
    marginBottom: 5,
  },
  closeButton: {
    backgroundColor: '#2196F3',
    padding: 15,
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