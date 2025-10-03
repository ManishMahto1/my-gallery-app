import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { GalleryImage, User } from '@/@types';

class FirebaseAPI {
  private imagesRef = firestore().collection('images');
  private usersRef = firestore().collection('users');

  async uploadImage(imageUri: string, userId: string): Promise<string> {
    const filename = imageUri.substring(imageUri.lastIndexOf('/') + 1);
    const reference = storage().ref(`images/${userId}/${filename}`);
    
    await reference.putFile(imageUri);
    return await reference.getDownloadURL();
  }

  async saveImageToFirestore(image: GalleryImage): Promise<void> {
    await this.imagesRef.doc(image.id).set({
      ...image,
      createdAt: firestore.Timestamp.fromDate(image.createdAt),
      updatedAt: firestore.Timestamp.fromDate(image.updatedAt),
    });
  }

  async getUserImages(userId: string): Promise<GalleryImage[]> {
    const snapshot = await this.imagesRef
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as GalleryImage;
    });
  }

  async deleteImageFromFirestore(imageId: string): Promise<void> {
    await this.imagesRef.doc(imageId).delete();
  }

  async updateUserProfile(userId: string, data: Partial<User>): Promise<void> {
    await this.usersRef.doc(userId).set(data, { merge: true });
  }
}

export default new FirebaseAPI();