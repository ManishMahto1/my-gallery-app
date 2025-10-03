import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

type PermissionType = 'camera' | 'photo' | 'microphone';

const permissionMap = {
  camera: Platform.select({
    ios: PERMISSIONS.IOS.CAMERA,
    android: PERMISSIONS.ANDROID.CAMERA,
    web: null,
  }),
  photo: Platform.select({
    ios: PERMISSIONS.IOS.PHOTO_LIBRARY,
    android: PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
    web: null,
  }),
  microphone: Platform.select({
    ios: PERMISSIONS.IOS.MICROPHONE,
    android: PERMISSIONS.ANDROID.RECORD_AUDIO,
    web: null,
  }),
};

export const usePermissions = (type: PermissionType) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkPermission();
  }, [type]);

  const checkPermission = async () => {
    if (Platform.OS === 'web') {
      setHasPermission(true);
      setIsLoading(false);
      return;
    }

    const permission = permissionMap[type];
    if (!permission) {
      setHasPermission(false);
      setIsLoading(false);
      return;
    }

    try {
      const result = await check(permission);
      setHasPermission(result === RESULTS.GRANTED);
    } catch (error) {
      console.error('Permission check error:', error);
      setHasPermission(false);
    } finally {
      setIsLoading(false);
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'web') {
      return true;
    }

    const permission = permissionMap[type];
    if (!permission) {
      return false;
    }

    try {
      const result = await request(permission);
      const granted = result === RESULTS.GRANTED;
      setHasPermission(granted);
      return granted;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  };

  return {
    hasPermission,
    isLoading,
    requestPermission,
    checkPermission,
  };
};