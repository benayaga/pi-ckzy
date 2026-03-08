import { Text, View } from 'react-native';
import type { OrderStatus } from '../types';

const colorMap: Record<OrderStatus, string> = {
  PLACED: 'bg-sky-100 text-sky-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  PREPARING: 'bg-amber-100 text-amber-700',
  READY: 'bg-green-100 text-green-700',
  PICKED_UP: 'bg-violet-100 text-violet-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700'
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const [bg, text] = colorMap[status].split(' ');
  return (
    <View className={`rounded-full px-2 py-1 ${bg}`}>
      <Text className={`text-xs font-semibold ${text}`}>{status.replace('_', ' ')}</Text>
    </View>
  );
}
