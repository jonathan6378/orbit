/**
 * Premium Bottom Sheet wrapper
 * 
 * Smooth, gesture-driven bottom sheet with blur backdrop
 */

import React, { useCallback, useMemo, forwardRef } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import GorhomBottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { useTheme } from '@/hooks/useTheme';
import { borderRadius, spacing } from '@/theme/spacing';

interface BottomSheetProps {
  children: React.ReactNode;
  snapPoints?: (string | number)[];
  onClose?: () => void;
  enablePanDownToClose?: boolean;
}

export const BottomSheet = forwardRef<GorhomBottomSheet, BottomSheetProps>(
  ({ children, snapPoints: customSnapPoints, onClose, enablePanDownToClose = true }, ref) => {
    const { colors } = useTheme();
    const snapPoints = useMemo(() => customSnapPoints || ['40%', '70%'], [customSnapPoints]);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.4}
        />
      ),
      []
    );

    return (
      <GorhomBottomSheet
        ref={ref}
        snapPoints={snapPoints}
        enablePanDownToClose={enablePanDownToClose}
        onClose={onClose}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={{
          backgroundColor: colors.border,
          width: 36,
          height: 4,
          borderRadius: 2,
        }}
        backgroundStyle={{
          backgroundColor: colors.surface,
          borderTopLeftRadius: borderRadius['3xl'],
          borderTopRightRadius: borderRadius['3xl'],
        }}
      >
        <BottomSheetView style={styles.content}>
          {children}
        </BottomSheetView>
      </GorhomBottomSheet>
    );
  }
);

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: spacing.xl,
  },
});
