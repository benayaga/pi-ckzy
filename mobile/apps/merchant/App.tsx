import 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { navigateToOrderFeedFromNotification, RootNavigator } from './src/navigation';

const queryClient = new QueryClient();

export default function App() {
  useEffect(() => {
    const responseListener = Notifications.addNotificationResponseReceivedListener(() => {
      navigateToOrderFeedFromNotification();
    });

    return () => {
      responseListener.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <RootNavigator />
        <StatusBar style="dark" />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
