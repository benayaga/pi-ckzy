import { Pressable, Text, View } from 'react-native';

export function AvailabilityToggle({
  value,
  onToggle,
  trueLabel = 'Online',
  falseLabel = 'Offline'
}: {
  value: boolean;
  onToggle: () => void;
  trueLabel?: string;
  falseLabel?: string;
}) {
  return (
    <Pressable onPress={onToggle} className={`flex-row items-center rounded-full px-3 py-2 ${value ? 'bg-green-100' : 'bg-slate-200'}`}>
      <View className={`mr-2 h-3 w-3 rounded-full ${value ? 'bg-green-600' : 'bg-slate-500'}`} />
      <Text className={`font-semibold ${value ? 'text-green-700' : 'text-slate-700'}`}>{value ? trueLabel : falseLabel}</Text>
    </Pressable>
  );
}
