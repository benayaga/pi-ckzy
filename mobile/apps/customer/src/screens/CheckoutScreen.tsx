import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
import { api } from '../lib/api';
import { useCartStore } from '../store/cart.store';
import type { RootStackParamList } from '../navigation';

export function CheckoutScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Checkout'>>();
  const navigation = useNavigation();
  const items = useCartStore((state) => state.items);
  const merchantId = useCartStore((state) => state.merchantId);
  const clearCart = useCartStore((state) => state.clearCart);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const placeOrder = async () => {
    if (!merchantId || items.length === 0) return;
    setLoading(true);
    setError('');

    try {
      const pickupTime = new Date(Date.now() + route.params.pickupInMinutes * 60 * 1000).toISOString();
      const order = await api.post<{ id: string; razorpayOrderId: string; amount: number; orderNumber: string }>('/orders', {
        merchantId,
        pickupTime,
        specialInstructions: route.params.instructions,
        items: items.map((item) => ({ catalogItemId: item.id, quantity: item.quantity }))
      });

      const paymentResult = await RazorpayCheckout.open({
        key: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ?? '',
        amount: `${Math.round(order.amount * 100)}`,
        currency: 'INR',
        order_id: order.razorpayOrderId,
        name: 'Pickzy',
        description: `Order ${order.orderNumber}`
      });

      await api.post('/payments/verify', {
        orderId: order.id,
        razorpayOrderId: order.razorpayOrderId,
        paymentId: paymentResult.razorpay_payment_id,
        signature: paymentResult.razorpay_signature
      });

      clearCart();
      navigation.navigate('OrderStatus' as never, { orderId: order.id } as never);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <Text className="text-xl font-bold text-slate-900">Checkout</Text>
      <Text className="mt-2 text-slate-600">Review your order and complete payment.</Text>
      {!!error && <Text className="mt-3 text-red-600">{error}</Text>}

      <Pressable onPress={placeOrder} disabled={loading} className="mt-4 rounded-lg bg-slate-900 p-3">
        {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-center font-semibold text-white">Pay with Razorpay</Text>}
      </Pressable>
    </View>
  );
}
