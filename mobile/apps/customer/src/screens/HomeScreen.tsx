import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { MerchantCard } from '../components/MerchantCard';
import { api } from '../lib/api';
import type { Merchant } from '../types';

export function HomeScreen() {
  const navigation = useNavigation();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Location permission denied');
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      setCoords({ lat: current.coords.latitude, lng: current.coords.longitude });
    })();
  }, []);

  const merchantsQuery = useQuery({
    queryKey: ['merchants', coords],
    enabled: !!coords,
    queryFn: () => api.get<Merchant[]>(`/merchants?lat=${coords?.lat}&lng=${coords?.lng}&radius=5`)
  });

  if (locationError) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{locationError}</Text></View>;
  if (merchantsQuery.isLoading || !coords) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (merchantsQuery.error) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{(merchantsQuery.error as Error).message}</Text></View>;

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <FlatList
        data={merchantsQuery.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MerchantCard merchant={item} onPress={() => navigation.navigate('MerchantMenu' as never, { merchantId: item.id } as never)} />
        )}
        ListEmptyComponent={<Text className="text-center text-slate-500">No merchants nearby.</Text>}
      />
    </View>
  );
}
