import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { api } from '../lib/api';
import type { Order } from '../types';

export function OrderHistoryScreen() {
  const navigation = useNavigation();
  const query = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get<Order[]>('/orders')
  });

  if (query.isLoading) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (query.error) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{(query.error as Error).message}</Text></View>;

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <FlatList
        data={query.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('OrderStatus' as never, { orderId: item.id } as never)} className="mb-3 rounded-xl bg-white p-4 shadow-sm">
            <View className="flex-row items-center justify-between">
              <Text className="font-semibold text-slate-900">{item.orderNumber}</Text>
              <OrderStatusBadge status={item.status} />
            </View>
            <Text className="mt-1 text-sm text-slate-600">₹{item.total}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text className="text-center text-slate-500">No orders yet.</Text>}
      />
    </View>
  );
}
