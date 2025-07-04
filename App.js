import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Landing from './Screens/Landing';
import RootMethodsListings from './Screens/RootMethodsListings';
import EqnsMethodsListings from './Screens/EqnsMethodsListings';
import GaussElimination from './Screens/GaussElimination';
import GaussJordan from './Screens/GaussJordan';
import GaussSeidel from './Screens/GaussSeidel';
import LU_decomposition from './Screens/LU_decompositon';
import Bisection from './Screens/Bisection'
import NewtonRaphson from './Screens/NewtonRaphson';
import Graph from './Backend/Graph';
import Matrix_Determinant from './Screens/Matrix_Determinant';
import Matrix_Inverse from './Screens/Matrix_Inverse';
import Matrix_Multiply from './Screens/Matrix_Multiply';
import Differentiation from './Screens/Differentiation';
import Integration from './Screens/Integration';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Landing">
          <Stack.Screen name="Landing" component={Landing} options={{ headerShown: false }}/>
          <Stack.Screen name="Graph" component={Graph} options={{ headerShown: false }}/>
          <Stack.Screen name="Bisection" component={Bisection} options={{ headerShown: false }}/>
          <Stack.Screen name="NewtonRaphson" component={NewtonRaphson} options={{ headerShown: false }}/>
          <Stack.Screen name="RootMethodsListings" component={RootMethodsListings} options={{ headerShown: false }}/>
          <Stack.Screen name="EqnsMethodsListings" component={EqnsMethodsListings} options={{ headerShown: false }}/>
          <Stack.Screen name="GaussElimination" component={GaussElimination} options={{ headerShown: false }}/>
          <Stack.Screen name="GaussJordan" component={GaussJordan} options={{ headerShown: false }}/>
          <Stack.Screen name="GaussSeidel" component={GaussSeidel} options={{ headerShown: false }}/>
          <Stack.Screen name="LU_decomposition" component={LU_decomposition} options={{ headerShown: false }}/>
          <Stack.Screen name="Matrix_Multiply" component={Matrix_Multiply} options={{ headerShown: false }}/>
          <Stack.Screen name="Matrix_Determinant" component={Matrix_Determinant} options={{ headerShown: false }}/>
          <Stack.Screen name="Matrix_Inverse" component={Matrix_Inverse} options={{ headerShown: false }}/>
          <Stack.Screen name="Differentiation" component={Differentiation} options={{ headerShown: false }}/>
          <Stack.Screen name="Integration" component={Integration} options={{ headerShown: false }}/>
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}