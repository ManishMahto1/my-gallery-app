// src/services/storageService.ts (fixed)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { openDatabase } from 'react-native-sqlite-storage';
import localforage from 'localforage';
import { GalleryImage, StorageService } from '@/@types';

class StorageServiceImpl implements StorageService {
  private db: any = null;
  private storageType: 'async' | 'sqlite' | 'indexeddb';

  constructor() {
    this.storageType = Platform.select({
      web: 'indexeddb',
      ios: 'async',
      android: 'async',  
      default: 'async',
    }) as 'async' | 'sqlite' | 'indexeddb';

    this.initialize().catch(err => console.error('Storage init error:', err));
  }

  private async initialize() {
    if (this.storageType === 'sqlite') {
      await this.initializeSQLite();
    } else if (this.storageType === 'indexeddb') {
      await this.initializeIndexedDB();
    }
  }

  private async initializeSQLite(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = openDatabase(
        { name: 'gallery.db', location: 'default' },
        () => {
          if (!this.db) {
            reject(new Error('SQLite DB failed to initialize'));
            return;
          }
          this.db.transaction((tx: any) => {
            tx.executeSql(
              `CREATE TABLE IF NOT EXISTS images (
                id TEXT PRIMARY KEY,
                uri TEXT NOT NULL,
                localUri TEXT,
                caption TEXT,
                voiceCaption TEXT,
                userId TEXT NOT NULL,
                createdAt TEXT NOT NULL,
                updatedAt TEXT NOT NULL,
                synced INTEGER DEFAULT 0,
                metadata TEXT
              )`,
              [],
              () => resolve(),
              (_: any, err: any) => reject(err)
            );
          });
        },
        (error) => reject(error)
      );
    });
  }

  private async initializeIndexedDB() {
    localforage.config({
      driver: localforage.INDEXEDDB,
      name: 'MyGalleryApp',
      version: 1.0,
      storeName: 'images',
    });
  }

  // ---------------- Save Image ----------------
  async saveImage(image: GalleryImage): Promise<void> {
    if (!image) throw new Error('Cannot save null image');
    if (this.storageType === 'sqlite') return this.saveImageSQLite(image);
    if (this.storageType === 'indexeddb') return this.saveImageIndexedDB(image);
    return this.saveImageAsync(image);
  }

  private async saveImageSQLite(image: GalleryImage): Promise<void> {
    if (!this.db) throw new Error('SQLite DB not initialized');
    return new Promise((resolve, reject) => {
      this.db.transaction((tx: any) => {
        tx.executeSql(
          `INSERT OR REPLACE INTO images
           (id, uri, localUri, caption, voiceCaption, userId, createdAt, updatedAt, synced, metadata)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            image.id,
            image.uri,
            image.localUri || null,
            image.caption || null,
            image.voiceCaption || null,
            image.userId,
            image.createdAt.toISOString(),
            image.updatedAt.toISOString(),
            image.synced ? 1 : 0,
            JSON.stringify(image.metadata || {}),
          ],
          () => resolve(),
          (_: any, error: any) => reject(error)
        );
      });
    });
  }

  private async saveImageIndexedDB(image: GalleryImage): Promise<void> {
    await localforage.setItem(image.id, image);
  }

  private async saveImageAsync(image: GalleryImage): Promise<void> {
    const images = (await this.getImages(image.userId)) || [];
    const index = images.findIndex(img => img.id === image.id);
    if (index !== -1) images[index] = image;
    else images.push(image);
    await AsyncStorage.setItem(`images_${image.userId}`, JSON.stringify(images));
  }

  // ---------------- Get Images ----------------
  async getImages(userId: string): Promise<GalleryImage[]> {
    if (this.storageType === 'sqlite') return this.getImagesSQLite(userId);
    if (this.storageType === 'indexeddb') return this.getImagesIndexedDB(userId);
    return this.getImagesAsync(userId);
  }

  private async getImagesSQLite(userId: string): Promise<GalleryImage[]> {
    if (!this.db) return [];
    return new Promise((resolve, reject) => {
      this.db.transaction((tx: any) => {
        tx.executeSql(
          'SELECT * FROM images WHERE userId = ? ORDER BY createdAt DESC',
          [userId],
          (_: any, results: any) => {
            const images: GalleryImage[] = [];
            for (let i = 0; i < results.rows.length; i++) {
              const row = results.rows.item(i);
              images.push({
                ...row,
                createdAt: new Date(row.createdAt),
                updatedAt: new Date(row.updatedAt),
                synced: row.synced === 1,
                metadata: JSON.parse(row.metadata || '{}'),
              });
            }
            resolve(images);
          },
          (_: any, error: any) => reject(error)
        );
      });
    });
  }

  private async getImagesIndexedDB(userId: string): Promise<GalleryImage[]> {
    const images: GalleryImage[] = [];
    await localforage.iterate((value: any) => {
      if (value?.userId === userId) images.push(value);
    });
    return images
      .map(img => ({
        ...img,
        createdAt: new Date(img.createdAt),
        updatedAt: new Date(img.updatedAt),
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  private async getImagesAsync(userId: string): Promise<GalleryImage[]> {
    const data = await AsyncStorage.getItem(`images_${userId}`);
    if (!data) return [];
    const images = JSON.parse(data);
    return images.map((img: any) => ({
      ...img,
      createdAt: new Date(img.createdAt),
      updatedAt: new Date(img.updatedAt),
    }));
  }

  // ---------------- Update Image ----------------
  async updateImage(id: string, data: Partial<GalleryImage>): Promise<void> {
    if (!data.userId) throw new Error('userId is required for update');
    const images = (await this.getImages(data.userId)) || [];
    const index = images.findIndex(img => img.id === id);
    if (index === -1) return;

    images[index] = { ...images[index], ...data, updatedAt: new Date(), synced: false };
    await this.saveImage(images[index]);
  }

  // ---------------- Delete Image ----------------
  async deleteImage(id: string): Promise<void> {
    if (this.storageType === 'sqlite') {
      if (!this.db) throw new Error('SQLite DB not initialized');
      return new Promise((resolve, reject) => {
        this.db.transaction((tx: any) => {
          tx.executeSql('DELETE FROM images WHERE id = ?', [id], () => resolve(), (_: any, err: any) => reject(err));
        });
      });
    } else if (this.storageType === 'indexeddb') {
      await localforage.removeItem(id);
    } else {
      const keys = await AsyncStorage.getAllKeys();
      const imageKeys = keys.filter(k => k.startsWith('images_'));
      for (const key of imageKeys) {
        const imgs = JSON.parse((await AsyncStorage.getItem(key)) || '[]');
        const filtered = imgs.filter((img: any) => img.id !== id);
        await AsyncStorage.setItem(key, JSON.stringify(filtered));
      }
    }
  }

  
  async syncImages(): Promise<void> {
    console.log('Syncing images with backend...');
    // Implement your backend sync logic here
  }
}

export default new StorageServiceImpl();