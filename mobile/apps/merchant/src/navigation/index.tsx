import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/auth.store';
import { LoginScreen } from '../screens/LoginScreen';
import { OrderFeedScreen } from '../screens/OrderFeedScreen';
import { OrderDetailScreen } from '../screens/OrderDetailScreen';
import { MenuManagementScreen } from '../screens/MenuManagementScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

export type MerchantRootStackParamList = {
  Login: undefined;
  Tabs: undefined;
  OrderDetail: { orderId: string };
};

const Stack = createStackNavigator<MerchantRootStackParamList>();
const Tab = createBottomTabNavigator();

export const merchantNavigationRef = createNavigationContainerRef<MerchantRootStackParamList>();

function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Orders" component={OrderFeedScreen} />
      <Tab.Screen name="Menu" component={MenuManagementScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export function navigateToOrderFeedFromNotification() {
  if (merchantNavigationRef.isReady()) {
    merchantNavigationRef.navigate('Tabs');
  }
}

export function RootNavigator() {
  const isAuthed = !!useAuthStore((state) => state.accessToken);

  return (
    <NavigationContainer ref={merchantNavigationRef}>
      <Stack.Navigator>
        {!isAuthed ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Order Details' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
