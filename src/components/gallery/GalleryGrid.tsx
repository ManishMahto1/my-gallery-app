import React, { useCallback } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { GalleryImage } from '@/@types/gallery.types';
import { spacing } from '@/styles/theme';

interface GalleryGridProps {
  images: GalleryImage[];
  onImagePress: (image: GalleryImage) => void;
  numColumns?: number;
}

const { width: screenWidth } = Dimensions.get('window');

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  images,
  onImagePress,
  numColumns = 3,
}) => {
  const imageSize = (screenWidth - spacing.md * (numColumns + 1)) / numColumns;

  const renderItem = useCallback(({ item }: { item: GalleryImage }) => (
    <TouchableOpacity
      style={[styles.imageContainer, { width: imageSize, height: imageSize }]}
      onPress={() => onImagePress(item)}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: item.uri }}
        style={styles.image}
        contentFit="cover"
      />
      {!item.synced && <View style={styles.syncBadge} />}
    </TouchableOpacity>
  ), [imageSize, onImagePress]);

  const keyExtractor = useCallback((item: GalleryImage) => item.id, []);

  return (
    <FlatList
      data={images}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={numColumns}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      initialNumToRender={12}
      maxToRenderPerBatch={12}
      windowSize={5}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.sm,
  },
  imageContainer: {
    margin: spacing.xs,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  syncBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF9500',
  },
});