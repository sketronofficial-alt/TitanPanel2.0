import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import TaskDetailScreen from './screens/TaskDetailScreen';
import MyTasksScreen from './screens/MyTasksScreen';
import ProfileScreen from './screens/ProfileScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [workerName, setWorkerName] = useState('');

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator 
            screenOptions={{
              headerStyle: {
                backgroundColor: '#667eea',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            {!isLoggedIn ? (
              <Stack.Screen 
                name="Login" 
                options={{ title: 'Вход для работников' }}
              >
                {(props) => (
                  <LoginScreen 
                    {...props} 
                    onLogin={(name) => {
                      setWorkerName(name);
                      setIsLoggedIn(true);
                    }} 
                  />
                )}
              </Stack.Screen>
            ) : (
              <>
                <Stack.Screen 
                  name="Home" 
                  options={{ title: 'Доступные задания' }}
                >
                  {(props) => (
                    <HomeScreen 
                      {...props} 
                      workerName={workerName} 
                    />
                  )}
                </Stack.Screen>
                <Stack.Screen 
                  name="TaskDetail" 
                  options={{ title: 'Задание' }}
                >
                  {(props) => (
                    <TaskDetailScreen 
                      {...props} 
                      workerName={workerName}
                      onTaskTaken={() => {}}
                    />
                  )}
                </Stack.Screen>
                <Stack.Screen 
                  name="MyTasks" 
                  options={{ title: 'Мои задания' }}
                >
                  {(props) => (
                    <MyTasksScreen 
                      {...props} 
                      workerName={workerName}
                    />
                  )}
                </Stack.Screen>
                <Stack.Screen 
                  name="Profile" 
                  options={{ title: 'Профиль' }}
                >
                  {(props) => (
                    <ProfileScreen 
                      {...props} 
                      workerName={workerName}
                      onLogout={() => {
                        setWorkerName('');
                        setIsLoggedIn(false);
                      }}
                    />
                  )}
                </Stack.Screen>
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
