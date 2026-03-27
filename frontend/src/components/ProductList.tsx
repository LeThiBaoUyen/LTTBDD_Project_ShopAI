import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { getProducts } from '../services/productService';

const ProductList = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    getProducts().then(setProducts);
  }, []);

  return (
    <FlatList
      data={products}
      keyExtractor={(item, index) =>
        item?._id?.toString() || item?.id?.toString() || `product-${index}`
      }
      renderItem={({ item }) => (
        <TouchableOpacity>
          <View style={{ flexDirection: 'row', marginBottom: 16 }}>
            <Image source={{ uri: item.images[0] }} style={{ width: 80, height: 80, borderRadius: 8 }} />
            <View style={{ marginLeft: 16 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{item.name}</Text>
              <Text>{item.price} VNĐ</Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
    />
  );
};

export default ProductList;
