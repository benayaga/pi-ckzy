import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { api } from '../lib/api';
import type { RootStackParamList } from '../navigation';
import type { Order, OrderStatus } from '../types';

const friendlyMessage: Record<OrderStatus, string> = {
  PLACED: 'Order placed. Waiting for restaurant confirmation.',
  CONFIRMED: 'Order confirmed. Restaurant has started preparation soon.',
  PREPARING: 'Your food is being prepared.',
  READY: 'Your order is ready for pickup. Please head to the merchant.',
  PICKED_UP: 'Picked up successfully. Enjoy your meal!',
  COMPLETED: 'Order completed. Thanks for using Pickzy!',
  CANCELLED: 'Order cancelled. Refund will be processed if applicable.'
};

export function OrderStatusScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'OrderStatus'>>();
  const navigation = useNavigation();

  const query = useQuery({
    queryKey: ['order', route.params.orderId],
    queryFn: () => api.get<Order>(`/orders/${route.params.orderId}`),
    refetchInterval: 10_000
  });

  const cancelOrder = async () => {
    await api.post(`/orders/${route.params.orderId}/cancel`);
    await query.refetch();
  };

  if (query.isLoading) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (query.error || !query.data) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{(query.error as Error)?.message ?? 'Failed'}</Text></View>;

  const status = query.data.status;

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <Text className="text-lg font-bold text-slate-900">Order {query.data.orderNumber}</Text>
      <View className="mt-3 self-start"><OrderStatusBadge status={status} /></View>
      <Text className="mt-3 text-slate-700">{friendlyMessage[status]}</Text>

      {(status === 'PLACED' || status === 'CONFIRMED') && (
        <Pressable onPress={cancelOrder} className="mt-4 rounded-lg bg-red-600 p-3">
          <Text className="text-center font-semibold text-white">Cancel Order</Text>
        </Pressable>
      )}

      <Pressable onPress={() => navigation.navigate('Tabs' as never)} className="mt-3 rounded-lg bg-slate-900 p-3">
        <Text className="text-center font-semibold text-white">Back to Home</Text>
      </Pressable>
    </View>
  );
}
