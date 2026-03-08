import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/auth.store';
import { LoginScreen } from '../screens/LoginScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { MerchantMenuScreen } from '../screens/MerchantMenuScreen';
import { CartScreen } from '../screens/CartScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { OrderStatusScreen } from '../screens/OrderStatusScreen';
import { OrderHistoryScreen } from '../screens/OrderHistoryScreen';

export type RootStackParamList = {
  Login: undefined;
  Tabs: undefined;
  MerchantMenu: { merchantId: string };
  Cart: undefined;
  Checkout: { pickupInMinutes: number; instructions?: string };
  OrderStatus: { orderId: string };
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Orders" component={OrderHistoryScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const isAuthed = !!useAuthStore((state) => state.accessToken);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!isAuthed ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="MerchantMenu" component={MerchantMenuScreen} options={{ title: 'Menu' }} />
            <Stack.Screen name="Cart" component={CartScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="OrderStatus" component={OrderStatusScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
