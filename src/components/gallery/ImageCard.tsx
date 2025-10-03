import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { GalleryImage } from '@/@types/gallery.types';
import { colors, spacing, typography } from '@/styles/theme';

interface ImageCardProps {
  image: GalleryImage;
  onPress: (image: GalleryImage) => void;
  onShare?: (image: GalleryImage) => void;
  onDelete?: (image: GalleryImage) => void;
  showActions?: boolean;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  image,
  onPress,
  onShare,
  onDelete,
  showActions = true,
}) => {
  const handleShare = () => {
    onShare?.(image);
  };

  const handleDelete = () => {
    onDelete?.(image);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(image)}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: image.uri }}
          style={styles.image}
          contentFit="cover"
        />
        
        {showActions && (
          <View style={styles.actionsContainer}>
            {onShare && (
              <TouchableOpacity
                style={[styles.actionButton, styles.shareButton]}
                onPress={handleShare}
              >
                <Icon name="share-variant" size={16} color="#fff" />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={handleDelete}
              >
                <Icon name="delete" size={16} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {!image.synced && <View style={styles.syncBadge} />}
      </View>

      {image.caption && (
        <View style={styles.captionContainer}>
          <Text style={styles.captionText} numberOfLines={2}>
            {image.caption}
          </Text>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.dateText}>
          {new Date(image.createdAt).toLocaleDateString()}
        </Text>
        {image.voiceCaption && (
          <Icon name="microphone" size={16} color={colors.text.tertiary} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    margin: spacing.sm,
    overflow: 'hidden',
    ...Platform.select({
      android: {
        elevation: 2,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
    }),
  },
  imageContainer: {
    position: 'relative',
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  actionsContainer: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  deleteButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.8)',
  },
  syncBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF9500',
  },
  captionContainer: {
    padding: spacing.md,
  },
  captionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    paddingTop: 0,
  },
  dateText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
});