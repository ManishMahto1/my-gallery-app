import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import voiceService from '@/services/voiceService';
import { colors, spacing, typography } from '@/styles/theme';

interface VoiceCaptionInputProps {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
}

export const VoiceCaptionInput: React.FC<VoiceCaptionInputProps> = ({
  value,
  onChange,
  placeholder = 'Add a caption...',
}) => {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const pulseAnim = useState(new Animated.Value(1))[0];

  useEffect(() => {
    if (isListening) startPulseAnimation();
    else pulseAnim.setValue(1);
  }, [isListening]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    ).start();
  };

  const handleVoicePress = async () => {
    if (isListening) await stopListening();
    else await startListening();
  };

  const startListening = async () => {
    setIsListening(true);
    setInterimText('');

    try {
      await voiceService.startListening(
        (result) => {
          if (result.isFinal) {
            onChange(value + ' ' + result.text);
            setInterimText('');
          } else {
            setInterimText(result.text);
          }
        },
        (error) => {
          console.error('Voice error:', error);
          setIsListening(false);
          setInterimText('');
        }
      );
    } catch (error) {
      console.error('Failed to start listening:', error);
      setIsListening(false);
    }
  };

  const stopListening = async () => {
    try {
      await voiceService.stopListening();
    } catch (error) {
      console.error('Failed to stop listening:', error);
    } finally {
      setIsListening(false);
      setInterimText('');
    }
  };

  const displayText = interimText || value;

 return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.text.tertiary}
        multiline
        value={displayText}
        onChangeText={onChange}
      />

      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
          onPress={handleVoicePress}
        >
          <Icon
            name={isListening ? 'microphone' : 'microphone-outline'}
            size={24}
            color={isListening ? '#fff' : colors.primary}
          />
        </TouchableOpacity>
      </Animated.View>

      {isListening && (
        <View style={styles.listeningIndicator}>
          <Text style={styles.listeningText}>Listening...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    minHeight: 80,
    maxHeight: 120,
  },
  voiceButton: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceButtonActive: { backgroundColor: colors.primary },
  listeningIndicator: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
    alignItems: 'center',
  },
  listeningText: {
    color: colors.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
