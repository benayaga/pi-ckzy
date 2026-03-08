import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { MerchantOrder } from '../types';

function formatCountdown(pickupTime: string) {
  const diffMs = new Date(pickupTime).getTime() - Date.now();
  const mins = Math.floor(Math.abs(diffMs) / 60000);
  return diffMs >= 0 ? `${mins}m left` : `${mins}m overdue`;
}

export function OrderCard({
  order,
  highlighted,
  onAccept,
  onReject,
  onOpen
}: {
  order: MerchantOrder;
  highlighted?: boolean;
  onAccept: () => void;
  onReject: (reason: string) => void;
  onOpen: () => void;
}) {
  const [showReasons, setShowReasons] = useState(false);
  const [countdown, setCountdown] = useState(() => formatCountdown(order.pickupTime));
  const summary = useMemo(() => order.items.map((i) => `${i.name} x${i.quantity}`).join(', '), [order.items]);

  useEffect(() => {
    setCountdown(formatCountdown(order.pickupTime));
    const interval = setInterval(() => setCountdown(formatCountdown(order.pickupTime)), 1000);
    return () => clearInterval(interval);
  }, [order.pickupTime]);

  return (
    <Pressable onPress={onOpen} className={`mb-3 rounded-xl p-4 shadow-sm ${highlighted ? 'bg-yellow-100' : 'bg-white'}`}>
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-slate-900">{order.orderNumber}</Text>
        <Text className="text-xs text-slate-600">{countdown}</Text>
      </View>
      <Text className="mt-1 text-sm text-slate-600" numberOfLines={2}>{summary}</Text>
      <Text className="mt-1 text-xs text-slate-500">Pickup: {new Date(order.pickupTime).toLocaleTimeString()}</Text>

      {order.status === 'PLACED' && (
        <View className="mt-3">
          <View className="flex-row gap-2">
            <Pressable onPress={onAccept} className="flex-1 rounded-lg bg-green-600 p-2"><Text className="text-center font-semibold text-white">Accept</Text></Pressable>
            <Pressable onPress={() => setShowReasons((v) => !v)} className="flex-1 rounded-lg bg-red-600 p-2"><Text className="text-center font-semibold text-white">Reject</Text></Pressable>
          </View>
          {showReasons && (
            <View className="mt-2 rounded-lg bg-red-50 p-2">
              {['Item unavailable', 'Too busy', 'Closing soon'].map((reason) => (
                <Pressable key={reason} className="rounded p-2" onPress={() => onReject(reason)}>
                  <Text className="text-sm text-red-700">{reason}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
}
