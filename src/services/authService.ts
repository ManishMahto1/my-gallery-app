import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/@types/auth.types';

const DUMMY_USER_KEY = 'DUMMY_USER';

class AuthService {
  async initialize() {
    // No external services required
    return;
  }

  async signIn(email: string, name: string): Promise<User> {
    const user: User = {
      id: Math.random().toString(36).substring(2, 11),
      email,
      name,
      profilePicture: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await AsyncStorage.setItem(DUMMY_USER_KEY, JSON.stringify(user));
    return user;
  }

  async signOut(): Promise<void> {
    await AsyncStorage.removeItem(DUMMY_USER_KEY);
  }

  async getCurrentUser(): Promise<User | null> {
    const json = await AsyncStorage.getItem(DUMMY_USER_KEY);
    return json ? (JSON.parse(json) as User) : null;
  }

  onAuthStateChanged(callback: (user: User | null) => void) {
    let currentUser: User | null = null;
    const checkUser = async () => {
      const user = await this.getCurrentUser();
      if (JSON.stringify(user) !== JSON.stringify(currentUser)) {
        currentUser = user;
        callback(currentUser);
      }
    };
    checkUser();
    const interval: ReturnType<typeof setInterval> = setInterval(checkUser, 1000);
    return () => clearInterval(interval);
  }
}

export default new AuthService();
