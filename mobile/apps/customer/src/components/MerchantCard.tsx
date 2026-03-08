import { Pressable, Text, View } from 'react-native';
import type { Merchant } from '../types';

export function MerchantCard({ merchant, onPress }: { merchant: Merchant; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="mb-3 rounded-xl bg-white p-4 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">{merchant.name}</Text>
        <View className={`rounded-full px-2 py-1 ${merchant.isOnline ? 'bg-green-100' : 'bg-red-100'}`}>
          <Text className={`text-xs font-medium ${merchant.isOnline ? 'text-green-700' : 'text-red-700'}`}>
            {merchant.isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>
      <Text className="mt-1 text-sm text-slate-500">{merchant.cuisineType ?? 'Multi-cuisine'}</Text>
      <View className="mt-2 flex-row gap-3">
        <Text className="text-xs text-slate-600">{(merchant.distanceKm ?? 0).toFixed(1)} km</Text>
        <Text className="text-xs text-slate-600">{merchant.avgPrepTime} min prep</Text>
        <Text className="text-xs text-slate-600">⭐ {merchant.rating ?? 0}</Text>
      </View>
    </Pressable>
  );
}
