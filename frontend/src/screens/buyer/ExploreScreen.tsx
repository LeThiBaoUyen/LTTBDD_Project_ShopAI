import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { productService } from '../../services/product-service';
import { Product } from '../../types/product';
import { useCart } from '../../contexts/cart-context';

export default function ExploreScreen({ navigation }: any) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addItem, isInCart } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await productService.getAll();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderProductCard = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { id: item.id })}
    >
      <Image
        source={{ uri: item.images?.[0] || 'https://picsum.photos/150/150' }}
        style={styles.image}
      />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.price}>
          {item.price?.toLocaleString('vi-VN')} ₫
        </Text>
        <TouchableOpacity
          style={[styles.button, isInCart(item.id) && styles.buttonAdded]}
          onPress={async () => {
            await addItem(item, 1);
          }}
        >
          <Text
            style={[
              styles.buttonText,
              isInCart(item.id) && styles.buttonTextAdded,
            ]}
          >
            {isInCart(item.id) ? '✓ Giỏ' : '🛒'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={item => item.id}
        renderItem={renderProductCard}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridRow}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  gridContent: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  gridRow: {
    gap: 8,
    marginBottom: 8,
  },
  productCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
  },
  info: {
    padding: 10,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1D1D1F',
    marginBottom: 4,
  },
  price: {
    fontSize: 13,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  buttonAdded: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1D1D1F',
  },
  buttonTextAdded: {
    color: '#fff',
  },
});
