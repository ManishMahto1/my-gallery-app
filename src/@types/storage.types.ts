import { GalleryImage } from "./gallery.types";

export interface StorageService {
  saveImage(image: GalleryImage): Promise<void>;
  getImages(userId: string): Promise<GalleryImage[]>;
  updateImage(id: string, data: Partial<GalleryImage>): Promise<void>;
  deleteImage(id: string): Promise<void>;
  syncImages(): Promise<void>;
}

export interface CacheConfig {
  maxAge: number;
  maxSize: number;
  strategy: 'cache-first' | 'network-first';
}