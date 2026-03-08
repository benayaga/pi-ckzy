import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { MenuItem } from '../components/MenuItem';
import { api } from '../lib/api';
import { useCartStore } from '../store/cart.store';
import type { Merchant } from '../types';
import type { RootStackParamList } from '../navigation';

export function MerchantMenuScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'MerchantMenu'>>();
  const navigation = useNavigation();
  const addItem = useCartStore((state) => state.addItem);
  const merchantInCart = useCartStore((state) => state.merchantId);
  const clearCart = useCartStore((state) => state.clearCart);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['merchant', route.params.merchantId],
    queryFn: () => api.get<Merchant>(`/merchants/${route.params.merchantId}`)
  });

  const items = useMemo(() => {
    if (!query.data?.catalogItems) return [];
    if (!selectedCategoryId) return query.data.catalogItems;
    return query.data.catalogItems.filter((item) => item.categoryId === selectedCategoryId);
  }, [query.data, selectedCategoryId]);

  if (query.isLoading) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (query.error || !query.data) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{(query.error as Error)?.message ?? 'Failed'}</Text></View>;

  const onAdd = (item: { id: string; name: string; price: number }) => {
    const proceed = () => addItem(query.data!.id, item);
    if (merchantInCart && merchantInCart !== query.data.id) {
      Alert.alert('Switch merchant?', 'Your current cart will be cleared.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear & Continue',
          style: 'destructive',
          onPress: () => {
            clearCart();
            proceed();
          }
        }
      ]);
      return;
    }
    proceed();
  };

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        <Pressable onPress={() => setSelectedCategoryId(null)} className="mr-2 rounded-full bg-slate-900 px-3 py-2">
          <Text className="text-white">All</Text>
        </Pressable>
        {(query.data.categories ?? []).map((category) => (
          <Pressable key={category.id} onPress={() => setSelectedCategoryId(category.id)} className="mr-2 rounded-full bg-white px-3 py-2">
            <Text>{category.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MenuItem item={item} onAdd={() => onAdd({ id: item.id, name: item.name, price: item.price })} />}
      />

      <Pressable onPress={() => navigation.navigate('Cart' as never)} className="mt-3 rounded-lg bg-slate-900 p-3">
        <Text className="text-center font-semibold text-white">Go to Cart</Text>
      </Pressable>
    </View>
  );
}
