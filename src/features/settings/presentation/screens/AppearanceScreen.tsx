import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import type { Language } from '@/src/core/i18n/language';
import { useAppearanceViewModel } from '@/src/features/settings/presentation/view-models/use-appearance.view-model';

export default function AppearanceScreen() {
  const router = useRouter();
  const { t, colors, mode, theme: preference, setTheme, themeOptions, language, setLanguage, languageOptions } =
    useAppearanceViewModel();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('appearance.title')}
        onBack={() => router.back()}
        backAccessibilityLabel={t('appearance.back')}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t('appearance.subtitle')}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('appearance.theme.title')}
        </Text>
        <View style={styles.options}>
          {themeOptions.map((option) => {
            const selected = preference === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => void setTheme(option.value)}
                accessibilityRole="radio"
                accessibilityLabel={
                  selected
                    ? t('appearance.accessibility.themeOptionSelected', {
                        label: option.label,
                      })
                    : t('appearance.accessibility.themeOption', {
                        label: option.label,
                      })
                }
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.option,
                  {
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.surface : colors.background,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <Text style={[styles.optionLabel, { color: colors.text }]}>
                  {option.label}
                </Text>
                {selected ? (
                  <View style={styles.selected}>
                    <Text style={[styles.selectedText, { color: colors.primary }]}>
                      {t('appearance.theme.selected')}
                    </Text>
                    <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.currentMode, { color: colors.textMuted }]}>
          {t('appearance.theme.currentMode', {
            mode: t(`appearance.mode.${mode}`),
          })}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('appearance.language.title')}
        </Text>
        <View style={styles.options}>
          {languageOptions.map((option) => {
            const selected = language === option.code;
            return (
              <Pressable
                key={option.code}
                onPress={() => void setLanguage(option.code as Language)}
                accessibilityRole="radio"
                accessibilityLabel={
                  selected
                    ? t('appearance.accessibility.languageOptionSelected', {
                        label: option.label,
                      })
                    : t('appearance.accessibility.languageOption', {
                        label: option.label,
                      })
                }
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.option,
                  {
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.surface : colors.background,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <Text style={[styles.optionLabel, { color: colors.text }]}>
                  {option.label}
                </Text>
                {selected ? (
                  <View style={styles.selected}>
                    <Text style={[styles.selectedText, { color: colors.primary }]}>
                      {t('appearance.theme.selected')}
                    </Text>
                    <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  subtitle: { marginTop: 8, marginBottom: 28, fontSize: 15, lineHeight: 22 },
  sectionTitle: { marginBottom: 12, fontSize: 18, fontWeight: '700' },
  options: { gap: 10 },
  option: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 12,
  },
  optionLabel: { fontSize: 16, fontWeight: '600' },
  selected: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  selectedText: { fontSize: 13, fontWeight: '600' },
  currentMode: { marginTop: 12, fontSize: 13 },
});
