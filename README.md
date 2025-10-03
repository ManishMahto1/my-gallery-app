![app Screenshot](/public/screenshot1.jpeg)
![app Screenshot](/public/screenshot2.jpeg)
![app Screenshot](/public/screenshot3.jpeg)
![app Screenshot](/public/screenshot4.jpeg)
![app Screenshot](/public/screenshot5.jpeg)

# My Gallery - React Native Cross-Platform App

A modern, cross-platform gallery application built with React Native that supports iOS, Android, and Web platforms. Features include image management, voice captions, authentication, and cloud synchronization.

## 🚀 Features

- 📱 **Cross-Platform**: Runs on iOS, Android, and Web
- 🔐 **Authentication**: Google Sign-In with Firebase
- 🖼️ **Image Management**: Upload from gallery or camera
- 🎤 **Voice Captions**: Voice-to-text for image captions
- ☁️ **Cloud Sync**: Firebase integration for data synchronization
- 🎨 **Modern UI**: Beautiful, responsive design
- 🔍 **Search & Filter**: Easy image discovery
- 📤 **Sharing**: Share images across platforms
- 🌙 **Dark Mode**: Theme support

## 🛠️ Tech Stack

- **Frontend**: React Native, TypeScript, Expo
- **Navigation**: React Navigation
- **State Management**: Zustand
- **Authentication**: Firebase Auth, Google Sign-In
- **Storage**: Firebase Storage, AsyncStorage, SQLite
- **Image Handling**: React Native Image Picker, FastImage
- **Voice Recognition**: React Native Voice
- **UI Components**: React Native Paper, Vector Icons

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/ManishMahto1/my-gallery-app.git
   cd gallery-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Fill in your Firebase and Google OAuth credentials
   ```

4. **Run the application**
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   
   # Web
   npm run web
   ```

## 🔧 Configuration

### Firebase Setup

1. Create a new Firebase project
2. Enable Authentication (Google provider)
3. Enable Firestore Database
4. Enable Storage
5. Add your app to the project and download configuration

### Google OAuth Setup

1. Go to Google Cloud Console
2. Create OAuth 2.0 credentials for:
   - Web application
   - iOS application
   - Android application
3. Add the credentials to your `.env` file

## 🏗️ Project Structure

```
src/
├── @types/              # TypeScript type definitions
├── api/                 # API integration & services
├── assets/              # Images, fonts, icons
├── components/          # Reusable UI components
│   ├── common/          # Shared components
│   ├── gallery/         # Gallery-specific components
│   ├── auth/            # Authentication components
│   └── voice/           # Voice input components
├── contexts/            # React Context providers
├── hooks/               # Custom React hooks
├── navigation/          # Navigation configuration
├── screens/             # Screen components
├── services/            # Business logic services
├── store/               # State management (Zustand)
├── styles/              # Global styles & theme
├── utils/               # Helper functions
└── App.tsx              # Root component
```

## 📱 Screens

- **Login Screen**: Google authentication
- **Gallery Screen**: Image grid with search and filtering
- **Add Image Modal**: Image selection with voice captions
- **Image Detail**: Full-screen image view with metadata

## 🔐 Authentication Flow

1. User taps "Sign in with Google"
2. Firebase handles OAuth flow
3. User data is stored in local state and AsyncStorage
4. Authentication state is persisted across app restarts

## 💾 Storage Strategy

- **Local Storage**: SQLite (mobile) / IndexedDB (web) for offline support
- **Cloud Storage**: Firebase Storage for image backup
- **Sync**: Automatic synchronization when online

## 🎤 Voice Recognition

- Uses device-native speech recognition
- Cross-platform support (iOS, Android, Web)
- Real-time transcription with confidence scores
- Fallback to manual input if unavailable

## 🚀 Deployment

### Mobile Apps
```bash
# Build for app stores
expo build:ios
expo build:android
```

### Web Deployment
```bash
# Build for web
expo build:web

# Deploy to hosting service (Netlify, Vercel, etc.)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review existing issues

---

**Built with ❤️ using React Native and Expo**