import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { OrderCard } from '../components/OrderCard';
import { api } from '../lib/api';
import { useOrdersStore } from '../store/orders.store';
import type { MerchantOrder } from '../types';

const ACTIVE_STATUS_QUERY = 'PLACED,CONFIRMED,PREPARING,READY';

async function playNewOrderSound() {
  const { sound } = await Audio.Sound.createAsync({
    uri: 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg'
  });
  await sound.playAsync();
  sound.setOnPlaybackStatusUpdate((status) => {
    if (status.isLoaded && status.didJustFinish) {
      sound.unloadAsync();
    }
  });
}

export function OrderFeedScreen() {
  const navigation = useNavigation();
  const setOrders = useOrdersStore((state) => state.setOrders);
  const addOrderToTop = useOrdersStore((state) => state.addOrderToTop);
  const updateOrderStatus = useOrdersStore((state) => state.updateOrderStatus);
  const activeOrders = useOrdersStore((state) => state.activeOrders);

  const [highlightedOrderIds, setHighlightedOrderIds] = useState<string[]>([]);
  const [banner, setBanner] = useState('');
  const previousIds = useRef<Set<string>>(new Set());

  const query = useQuery({
    queryKey: ['merchant-orders-feed'],
    queryFn: () => api.get<MerchantOrder[]>(`/merchant/orders?status=${ACTIVE_STATUS_QUERY}`),
    refetchInterval: 5000
  });

  useEffect(() => {
    if (!query.data) return;

    const incoming = query.data;
    const incomingIds = new Set(incoming.map((order) => order.id));
    const newPlaced = incoming.filter((order) => order.status === 'PLACED' && !previousIds.current.has(order.id));

    setOrders(incoming);
    previousIds.current = incomingIds;

    if (newPlaced.length > 0) {
      setHighlightedOrderIds(newPlaced.map((o) => o.id));
      setBanner(`New order ${newPlaced[0].orderNumber} received!`);
      playNewOrderSound().catch(() => null);

      const timer = setTimeout(() => {
        setBanner('');
        setHighlightedOrderIds([]);
      }, 6000);

      return () => clearTimeout(timer);
    }
  }, [query.data, setOrders]);

  useEffect(() => {
    const foregroundListener = Notifications.addNotificationReceivedListener(() => {
      setBanner('New order notification received');
      playNewOrderSound().catch(() => null);
    });

    return () => {
      foregroundListener.remove();
    };
  }, []);

  const sortedOrders = useMemo(() => {
    const placed = activeOrders.filter((order) => order.status === 'PLACED');
    const rest = activeOrders.filter((order) => order.status !== 'PLACED');
    return [...placed, ...rest];
  }, [activeOrders]);

  const updateStatus = async (orderId: string, status: MerchantOrder['status'], reason?: string) => {
    await api.patch(`/merchant/orders/${orderId}/status`, { status, reason });
    updateOrderStatus(orderId, status);
    await query.refetch();
  };

  if (query.isLoading) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (query.error) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{(query.error as Error).message}</Text></View>;

  return (
    <View className="flex-1 bg-slate-100 p-4">
      {!!banner && (
        <View className="mb-3 rounded-lg bg-yellow-200 p-3">
          <Text className="font-semibold text-yellow-900">{banner}</Text>
        </View>
      )}

      <FlatList
        data={sortedOrders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            highlighted={highlightedOrderIds.includes(item.id)}
            onAccept={() => updateStatus(item.id, 'CONFIRMED')}
            onReject={(reason) => updateStatus(item.id, 'CANCELLED', reason)}
            onOpen={() => navigation.navigate('OrderDetail' as never, { orderId: item.id } as never)}
          />
        )}
        ListEmptyComponent={<Text className="text-center text-slate-500">No active orders</Text>}
      />
    </View>
  );
}
