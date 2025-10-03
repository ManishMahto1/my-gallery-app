import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuthStore } from '@/store/authStore';
import { useGalleryStore } from '@/store/galleryStore';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { VoiceCaptionInput } from '@/components/voice/VoiceCaptionInput';
import imagePickerService from '@/services/imagePickerService';
import { colors, spacing, typography } from '@/styles/theme';
import { GalleryImage } from '@/@types/gallery.types';
import { ImagePickerResult } from '@/@types/gallery.types'; // Assuming ImagePickerResult is defined here

export const GalleryScreen: React.FC = () => {
  const { user, signOut } = useAuthStore();
  const { images, isLoading, loadImages, addImage, selectedImage, setSelectedImage } = useGalleryStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newImage, setNewImage] = useState<ImagePickerResult | null>(null);
  const [caption, setCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [detailAspectRatio, setDetailAspectRatio] = useState(1);

  useEffect(() => {
    if (user) {
      loadImages(user.id);
    }
  }, [user]);

  useEffect(() => {
    if (selectedImage) {
      Image.getSize(selectedImage.uri, (width, height) => {
        setDetailAspectRatio(width / height);
      }, (error) => {
        console.error('Failed to get image size:', error);
        setDetailAspectRatio(1);
      });
    }
  }, [selectedImage]);

  const handleAddImage = () => {
    setShowAddModal(true);
  };

  const handleSelectFromGallery = async () => {
    const result = await imagePickerService.pickImageFromGallery();
    if (result) {
      setNewImage(result);
    }
  };

  const handleTakePhoto = async () => {
    const result = await imagePickerService.takePhoto();
    if (result) {
      setNewImage(result);
    }
  };

  const handleSaveImage = async () => {
    if (!newImage || !user) return;

    setIsUploading(true);
    try {
      await addImage({
        uri: newImage.uri,
        caption,
        userId: user.id,
      });

      setShowAddModal(false);
      setNewImage(null);
      setCaption('');
    } catch (error) {
      console.error('Failed to save image:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleImagePress = (image: GalleryImage) => {
    setSelectedImage(image);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (isLoading && images.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Image
            source={{ uri: user?.profilePicture }}
            style={styles.avatar}
          />
          <View>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
          <Icon name="logout" size={24} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Gallery Grid */}
      {images.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="image-outline" size={80} color={colors.text.tertiary} />
          <Text style={styles.emptyStateText}>No images yet</Text>
          <Text style={styles.emptyStateSubtext}>
            Tap the + button to add your first image
          </Text>
        </View>
      ) : (
        <GalleryGrid
          images={images}
          onImagePress={handleImagePress}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddImage}
      >
        <Icon name="plus" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add Image Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Image</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Icon name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {!newImage ? (
                <View style={styles.pickerButtons}>
                  <TouchableOpacity
                    style={styles.pickerButton}
                    onPress={handleSelectFromGallery}
                  >
                    <Icon name="image" size={40} color={colors.primary} />
                    <Text style={styles.pickerButtonText}>Choose from Gallery</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.pickerButton}
                    onPress={handleTakePhoto}
                  >
                    <Icon name="camera" size={40} color={colors.primary} />
                    <Text style={styles.pickerButtonText}>Take Photo</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Image
                    source={{ uri: newImage.uri }}
                    style={[
                      styles.previewImage,
                      { aspectRatio: newImage.width / newImage.height },
                    ]}
                    resizeMode="contain"
                  />

                  <VoiceCaptionInput
                    value={caption}
                    onChange={setCaption}
                    placeholder="Add a caption..."
                  />

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={styles.changeImageButton}
                      onPress={() => setNewImage(null)}
                    >
                      <Text style={styles.changeImageButtonText}>
                        Change Image
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.saveButton,
                        isUploading && styles.saveButtonDisabled,
                      ]}
                      onPress={handleSaveImage}
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.saveButtonText}>Save</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Image Detail Modal */}
      <Modal
        visible={!!selectedImage}
        animationType="fade"
        transparent
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={styles.detailModalOverlay}>
          <TouchableOpacity
            style={styles.detailModalClose}
            onPress={() => setSelectedImage(null)}
          >
            <Icon name="close" size={32} color="#fff" />
          </TouchableOpacity>

          {selectedImage && (
            <ScrollView
              style={styles.detailContent}
              contentContainerStyle={styles.detailContentContainer}
            >
              <Image
                source={{ uri: selectedImage.uri }}
                style={[
                  styles.detailImage,
                  { aspectRatio: detailAspectRatio },
                ]}
                resizeMode="contain"
              />
              {selectedImage.caption && (
                <View style={styles.captionContainer}>
                  <Text style={styles.captionText}>
                    {selectedImage.caption}
                  </Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: spacing.md,
  },
  userName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  userEmail: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  signOutButton: {
    padding: spacing.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyStateText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  emptyStateSubtext: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.lg,
  },
  pickerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.xl,
  },
  pickerButton: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    width: '45%',
  },
  pickerButtonText: {
    marginTop: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    textAlign: 'center',
  },
  previewImage: {
    width: '100%',
    borderRadius: 12,
    marginBottom: spacing.lg,
    backgroundColor: '#f0f0f0',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  changeImageButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  changeImageButtonText: {
    color: colors.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  saveButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  detailModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  detailModalClose: {
    position: 'absolute',
    top: 50,
    right: spacing.lg,
    zIndex: 10,
    padding: spacing.sm,
  },
  detailContent: {
    flex: 1,
  },
  detailContentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  detailImage: {
    width: '100%',
  },
  captionContainer: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  captionText: {
    fontSize: typography.sizes.lg,
    color: '#fff',
    textAlign: 'center',
  },
});