import { useNavigation } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { CartItem } from '../components/CartItem';
import { PickupTimeSelector } from '../components/PickupTimeSelector';
import { useCartStore } from '../store/cart.store';

export function CartScreen() {
  const navigation = useNavigation();
  const items = useCartStore((state) => state.items);
  const increaseItem = useCartStore((state) => state.increaseItem);
  const decreaseItem = useCartStore((state) => state.decreaseItem);
  const [pickupInMinutes, setPickupInMinutes] = useState(30);
  const [instructions, setInstructions] = useState('');

  const total = useMemo(() => items.reduce((acc, item) => acc + item.price * item.quantity, 0), [items]);

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CartItem
            name={item.name}
            quantity={item.quantity}
            price={item.price}
            onIncrease={() => increaseItem(item.id)}
            onDecrease={() => decreaseItem(item.id)}
          />
        )}
        ListEmptyComponent={<Text className="text-center text-slate-500">Cart is empty</Text>}
      />

      <Text className="mb-2 mt-2 text-sm text-slate-700">Pickup Time</Text>
      <PickupTimeSelector value={pickupInMinutes} onChange={setPickupInMinutes} />

      <Text className="mb-1 mt-3 text-sm text-slate-700">Special Instructions</Text>
      <TextInput
        className="rounded-lg border border-slate-300 bg-white p-3"
        placeholder="Less spicy, no onions..."
        value={instructions}
        onChangeText={setInstructions}
      />

      <Text className="mt-3 text-lg font-semibold text-slate-900">Total: ₹{total}</Text>
      <Pressable
        onPress={() => navigation.navigate('Checkout' as never, { pickupInMinutes, instructions } as never)}
        className="mt-3 rounded-lg bg-slate-900 p-3"
      >
        <Text className="text-center font-semibold text-white">Proceed to Pay</Text>
      </Pressable>
    </View>
  );
}
