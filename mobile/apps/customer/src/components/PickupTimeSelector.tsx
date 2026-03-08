import { Pressable, Text, View } from 'react-native';

const options = [15, 30, 45, 60];

export function PickupTimeSelector({ value, onChange }: { value: number; onChange: (minutes: number) => void }) {
  return (
    <View className="flex-row gap-2">
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onChange(option)}
          className={`rounded-lg px-3 py-2 ${value === option ? 'bg-slate-900' : 'bg-slate-200'}`}
        >
          <Text className={`${value === option ? 'text-white' : 'text-slate-800'} text-sm font-medium`}>{option} min</Text>
        </Pressable>
      ))}
    </View>
  );
}
