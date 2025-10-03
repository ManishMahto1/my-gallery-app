import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AppNavigator } from '@/navigation/AppNavigator';
import authService from '@/services/authService';

const App: React.FC = () => {
  useEffect(() => {
    // Initialize authentication service
    authService.initialize();
  }, []);

  return (
    <ThemeProvider>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="transparent" 
        translucent 
      />
      <AppNavigator />
    </ThemeProvider>
  );
};

export default App;