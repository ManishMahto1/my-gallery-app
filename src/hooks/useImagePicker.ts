import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import imagePickerService from '@/services/imagePickerService';
import { usePermissions } from './usePermissions';
import { ImagePickerResult } from '@/@types';

export const useImagePicker = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { hasPermission: hasCameraPermission, requestPermission: requestCameraPermission } = usePermissions('camera');
  const { hasPermission: hasPhotoPermission, requestPermission: requestPhotoPermission } = usePermissions('photo');

  const pickImageFromGallery = async (): Promise<ImagePickerResult | null> => {
    setIsLoading(true);
    try {
      if (Platform.OS !== 'web' && !hasPhotoPermission) {
        const granted = await requestPhotoPermission();
        if (!granted) {
          Alert.alert('Permission Required', 'Please grant photo library access to select images.');
          return null;
        }
      }

      const result = await imagePickerService.pickImageFromGallery();
      return result;
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image from gallery.');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const takePhoto = async (): Promise<ImagePickerResult | null> => {
    setIsLoading(true);
    try {
      if (Platform.OS !== 'web' && !hasCameraPermission) {
        const granted = await requestCameraPermission();
        if (!granted) {
          Alert.alert('Permission Required', 'Please grant camera access to take photos.');
          return null;
        }
      }

      const result = await imagePickerService.takePhoto();
      return result;
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to take photo.');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    pickImageFromGallery,
    takePhoto,
    isLoading,
    hasCameraPermission,
    hasPhotoPermission,
  };
};