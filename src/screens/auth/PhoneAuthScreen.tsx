/**
 * Phone Auth Screen - OTP verification flow
 * 
 * Clean, focused, smooth UX
 */

import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { sendPhoneOTP, verifyPhoneOTP } from '@/services/auth';
import { Text, Button, Input } from '@/components/ui';
import { spacing, borderRadius } from '@/theme/spacing';

export function PhoneAuthScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { setUser } = useAuthStore();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('+91 ');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [confirmation, setConfirmation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const handleSendOTP = async () => {
    if (phoneNumber.replace(/\s/g, '').length < 12) {
      Alert.alert('Invalid number', 'Please enter a valid phone number');
      return;
    }

    try {
      setIsLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const confirm = await sendPhoneOTP(phoneNumber.replace(/\s/g, ''));
      setConfirmation(confirm);
      setStep('otp');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const code = otp.join('');
    if (code.length !== 6) return;

    try {
      setIsLoading(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const user = await verifyPhoneOTP(confirmation, code);
      setUser(user);
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Invalid OTP', 'Please check the code and try again');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((digit) => digit !== '')) {
      handleVerifyOTP();
    }
  };

  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Back button */}
      <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text variant="bodyMedium" color={colors.textSecondary}>
          ← Back
        </Text>
      </Pressable>

      {step === 'phone' ? (
        <Animated.View entering={FadeInDown.duration(500)} style={styles.content}>
          <Text variant="displaySmall" style={styles.title}>
            What's your{'\n'}number?
          </Text>
          <Text variant="bodyMedium" color={colors.textSecondary} style={styles.subtitle}>
            We'll send you a verification code
          </Text>

          <Input
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            placeholder="+91 98765 43210"
            containerStyle={styles.phoneInput}
            autoFocus
          />

          <Button
            title="Send Code"
            onPress={handleSendOTP}
            loading={isLoading}
            fullWidth
            size="lg"
          />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInDown.duration(500)} style={styles.content}>
          <Text variant="displaySmall" style={styles.title}>
            Enter the{'\n'}code
          </Text>
          <Text variant="bodyMedium" color={colors.textSecondary} style={styles.subtitle}>
            Sent to {phoneNumber}
          </Text>

          {/* OTP Input */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (otpRefs.current[index] = ref)}
                style={[
                  styles.otpInput,
                  {
                    backgroundColor: colors.backgroundTertiary,
                    borderColor: digit ? colors.text : colors.border,
                    color: colors.text,
                  },
                ]}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={({ nativeEvent }) =>
                  handleOtpKeyPress(nativeEvent.key, index)
                }
                keyboardType="number-pad"
                maxLength={1}
                autoFocus={index === 0}
                selectTextOnFocus
              />
            ))}
          </View>

          <Pressable
            style={styles.resendButton}
            onPress={handleSendOTP}
          >
            <Text variant="labelMedium" color={colors.accent}>
              Resend code
            </Text>
          </Pressable>
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    paddingTop: 60,
    paddingLeft: spacing.xl,
    paddingBottom: spacing.lg,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['3xl'],
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 32,
  },
  phoneInput: {
    marginBottom: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  otpInput: {
    flex: 1,
    height: 56,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '600',
  },
  resendButton: {
    alignSelf: 'center',
    padding: 8,
  },
});
