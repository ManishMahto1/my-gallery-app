import { Platform } from 'react-native';
import { VoiceInputResult } from '@/@types/gallery.types';

let ExpoSpeechRecognition: any = null;
try {
  // Only load if available
  ExpoSpeechRecognition = require('expo-speech-recognition');
} catch {
  ExpoSpeechRecognition = null;
}

class VoiceService {
  private isListening = false;
  private recognition: any = null;

  async startListening(
    onResult: (result: VoiceInputResult) => void,
    onError: (error: string) => void
  ): Promise<void> {
    if (this.isListening) return;

    //  Native (Android/iOS with prebuild)
    if (ExpoSpeechRecognition?.ExpoSpeechRecognitionModule) {
      try {
        const permResult = await ExpoSpeechRecognition.ExpoSpeechRecognitionModule.requestPermissionsAsync();
        if (!permResult.granted) {
          onError('Microphone permission not granted');
          return;
        }

        ExpoSpeechRecognition.ExpoSpeechRecognitionModule.start({
          lang: 'en-US',
          interimResults: true,
          continuous: false,
        });

        ExpoSpeechRecognition.ExpoSpeechRecognitionModule.addListener('result', (event: any) => {
          const transcript = event.results[0]?.transcript || '';
          const isFinal = event.isFinal;
          onResult({
            text: transcript,
            confidence: isFinal ? 1 : 0.5,
            isFinal,
          });
        });

        this.isListening = true;
      } catch (err: any) {
        onError(err.message || 'Failed to start native voice recognition');
      }
      return;
    }

    //  Web fallback
    if (Platform.OS === 'web' && 'webkitSpeechRecognition' in window) {
      try {
        const SpeechRecognition =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onresult = (event: any) => {
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            const isFinal = event.results[i].isFinal;
            onResult({
              text: transcript,
              confidence: isFinal ? event.results[i][0].confidence : 0.5,
              isFinal,
            });
          }
        };

        this.recognition.onerror = (e: any) => {
          onError(e.error || 'Web speech recognition error');
        };

        this.recognition.start();
        this.isListening = true;
      } catch (err: any) {
        onError(err.message || 'Failed to start web speech recognition');
      }
      return;
    }

    // ❌ No speech recognition available
    onError('Speech recognition is not supported on this platform. Please build a dev client.');
  }

  async stopListening(): Promise<void> {
    if (!this.isListening) return;

    if (ExpoSpeechRecognition?.ExpoSpeechRecognitionModule) {
      try {
        await ExpoSpeechRecognition.ExpoSpeechRecognitionModule.stop();
      } catch (e) {
        console.error('Native stop error:', e);
      }
    } else if (this.recognition) {
      this.recognition.stop();
    }

    this.isListening = false;
  }

  getIsListening(): boolean {
    return this.isListening;
  }
}

export default new VoiceService();
