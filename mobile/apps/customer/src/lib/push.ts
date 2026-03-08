import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { api } from './api';

export async function registerForPushToken() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const permissionResponse = await Notifications.requestPermissionsAsync();
    finalStatus = permissionResponse.status;
  }

  if (finalStatus !== 'granted') {
    throw new Error('Push notification permission denied');
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  await api.post('/auth/push-token', {
    expoToken: token,
    platform: Platform.OS === 'ios' ? 'ios' : 'android'
  });

  return token;
}
