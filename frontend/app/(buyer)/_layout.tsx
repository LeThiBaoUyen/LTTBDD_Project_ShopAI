import { Stack } from "expo-router";

export default function BuyerLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="product-detail" />
      <Stack.Screen name="cart" />
    </Stack>
  );
}
