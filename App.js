import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Briefcase, FlaskConical, Building2 } from 'lucide-react-native';

import { GameStateProvider } from './src/context/GameStateContext';

import MarketplaceScreen from './src/screens/MarketplaceScreen';
import NegotiationScreen from './src/screens/NegotiationScreen';
import WorkflowScreen from './src/screens/WorkflowScreen';
import CompanyScreen from './src/screens/CompanyScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const MarketplaceStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MarketplaceList" component={MarketplaceScreen} />
    <Stack.Screen name="Negotiation" component={NegotiationScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => {
        if (route.name === 'Marketplace') {
          return <Briefcase color={color} size={size} />;
        } else if (route.name === 'Workflow') {
          return <FlaskConical color={color} size={size} />;
        } else if (route.name === 'Company') {
          return <Building2 color={color} size={size} />;
        }
      },
      tabBarActiveTintColor: '#00ffcc',
      tabBarInactiveTintColor: 'gray',
      headerStyle: { backgroundColor: '#111' },
      headerTintColor: '#fff',
      tabBarStyle: { backgroundColor: '#111', borderTopColor: '#333' }
    })}
  >
    <Tab.Screen name="Marketplace" component={MarketplaceStack} />
    <Tab.Screen name="Workflow" component={WorkflowScreen} />
    <Tab.Screen name="Company" component={CompanyScreen} />
  </Tab.Navigator>
);

const customDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0a0a0a',
    card: '#1a1a1a',
    text: '#ffffff',
    border: '#333333',
    primary: '#00ffcc',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <GameStateProvider>
        <NavigationContainer theme={customDarkTheme}>
          <AppNavigator />
        </NavigationContainer>
      </GameStateProvider>
    </SafeAreaProvider>
  );
}
