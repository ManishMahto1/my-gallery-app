export interface GalleryImage {
  id: string;
  uri: string;
  localUri?: string;
  caption: string;
  voiceCaption?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  synced: boolean;
  metadata?: {
    width: number;
    height: number;
    fileSize: number;
    mimeType: string;
  };
}

export interface ImagePickerResult {
  uri: string;
  width: number;
  height: number;
  fileSize: number;
  type: string;
  fileName: string;
}

export interface VoiceInputResult {
  text: string;
  confidence: number;
  isFinal: boolean;
}