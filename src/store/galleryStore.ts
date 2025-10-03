
// src/store/galleryStore.ts
import 'react-native-get-random-values'; 
import { create } from 'zustand';
import { GalleryImage } from '@/@types/gallery.types';
import storageService from '@/services/storageService';
import { v4 as uuidv4 } from 'uuid';

interface GalleryState {
  images: GalleryImage[];
  isLoading: boolean;
  error: string | null;
  selectedImage: GalleryImage | null;

  // Actions
  loadImages: (userId: string) => Promise<void>;
  addImage: (image: Omit<GalleryImage, 'id' | 'createdAt' | 'updatedAt' | 'synced'>) => Promise<void>;
  updateImage: (id: string, data: Partial<GalleryImage>) => Promise<void>;
  deleteImage: (id: string) => Promise<void>;
  setSelectedImage: (image: GalleryImage | null) => void;
  syncImages: () => Promise<void>;
}

export const useGalleryStore = create<GalleryState>((set, get) => ({
  images: [],
  isLoading: false,
  error: null,
  selectedImage: null,

  loadImages: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const images = await storageService.getImages(userId);
      set({ images, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addImage: async (imageData) => {
    const newImage: GalleryImage = {
      ...imageData,
      id: uuidv4(), 
      createdAt: new Date(),
      updatedAt: new Date(),
      synced: false,
    };

    try {
      await storageService.saveImage(newImage);
      set((state) => ({
        images: [newImage, ...state.images],
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  updateImage: async (id: string, data: Partial<GalleryImage>) => {
    try {
      const updatedData = {
        ...data,
        updatedAt: new Date(),
        synced: false,
      };

      await storageService.updateImage(id, updatedData);

      set((state) => ({
        images: state.images.map((img) =>
          img.id === id ? { ...img, ...updatedData } : img
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  deleteImage: async (id: string) => {
    try {
      await storageService.deleteImage(id);
      set((state) => ({
        images: state.images.filter((img) => img.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  setSelectedImage: (image: GalleryImage | null) => {
    set({ selectedImage: image });
  },

  syncImages: async () => {
    set({ isLoading: true });
    try {
      await storageService.syncImages();
      const { images } = get();
      const userId = images[0]?.userId;
      if (userId) {
        await get().loadImages(userId);
      }
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },
}));


/* import { create } from 'zustand';
import { GalleryImage } from '@/@types/gallery.types';
import storageService from '@/services/storageService';
import { v4 as uuidv4 } from 'uuid';

interface GalleryState {
  images: GalleryImage[];
  isLoading: boolean;
  error: string | null;
  selectedImage: GalleryImage | null;
   
  // Actions
  loadImages: (userId: string) => Promise<void>;
  addImage: (image: Omit<GalleryImage, 'id' | 'createdAt' | 'updatedAt' | 'synced'>) => Promise<void>;
  updateImage: (id: string, data: Partial<GalleryImage>) => Promise<void>;
  deleteImage: (id: string) => Promise<void>;
  setSelectedImage: (image: GalleryImage | null) => void;
  syncImages: () => Promise<void>;
}

export const useGalleryStore = create<GalleryState>((set, get) => ({
  images: [],
  isLoading: false,
  error: null,
  selectedImage: null,

  loadImages: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const images = await storageService.getImages(userId);
      set({ images, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addImage: async (imageData) => {
    const newImage: GalleryImage = {
      ...imageData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
      synced: false,
    };

    try {
      await storageService.saveImage(newImage);
      set((state) => ({
        images: [newImage, ...state.images],
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  updateImage: async (id: string, data: Partial<GalleryImage>) => {
    try {
      const updatedData = {
        ...data,
        updatedAt: new Date(),
        synced: false,
      };
      
      await storageService.updateImage(id, updatedData);
      
      set((state) => ({
        images: state.images.map((img) =>
          img.id === id ? { ...img, ...updatedData } : img
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  deleteImage: async (id: string) => {
    try {
      await storageService.deleteImage(id);
      set((state) => ({
        images: state.images.filter((img) => img.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  setSelectedImage: (image: GalleryImage | null) => {
    set({ selectedImage: image });
  },

  syncImages: async () => {
    set({ isLoading: true });
    try {
      await storageService.syncImages();
      const { images } = get();
      const userId = images[0]?.userId;
      if (userId) {
        await get().loadImages(userId);
      }
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },
})); */