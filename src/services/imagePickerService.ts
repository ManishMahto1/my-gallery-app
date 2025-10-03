import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { ImagePickerResult } from '@/@types/gallery.types';

class ImagePickerService {
  // Request permission for gallery access
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return true;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  }

  // Request permission for camera
  async requestCameraPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return true;

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
  }

  // Pick image from gallery
  async pickImageFromGallery(): Promise<ImagePickerResult | null> {
    try {
      if (!(await this.requestPermissions())) {
        throw new Error('Permission denied');
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
      });

      if (result.canceled) return null;

      const image = result.assets[0];
      return {
        uri: image.uri,
        width: image.width,
        height: image.height,
        fileSize: 0, // Expo doesn’t provide file size directly
        type: image.type || 'image/jpeg',
        fileName: image.uri.split('/').pop() || `image_${Date.now()}.jpg`,
      };
    } catch (error) {
      console.error('Image Picker Error:', error);
      return null;
    }
  }

  // Take photo with camera
  async takePhoto(): Promise<ImagePickerResult | null> {
    try {
      if (!(await this.requestCameraPermissions())) {
        throw new Error('Camera permission denied');
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
      });

      if (result.canceled) return null;

      const image = result.assets[0];
      return {
        uri: image.uri,
        width: image.width,
        height: image.height,
        fileSize: 0,
        type: image.type || 'image/jpeg',
        fileName: image.uri.split('/').pop() || `photo_${Date.now()}.jpg`,
      };
    } catch (error) {
      console.error('Camera Error:', error);
      return null;
    }
  }
}

export default new ImagePickerService();