import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Language } from '@/src/core/i18n/language';
import ChoiceOption from '@/src/features/settings/presentation/components/ChoiceOption';
import { useAppearanceViewModel } from '@/src/features/settings/presentation/view-models/use-appearance.view-model';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

export default function AppearanceScreen() {
  const router = useRouter();
  const { t, mode, theme, setTheme, themeOptions, language, setLanguage, languageOptions } = useAppearanceViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title={t('appearance.title')} onBack={() => router.back()} backAccessibilityLabel={t('appearance.back')} />

        <ScrollView contentContainerClassName="px-5 pb-8">
          <Text className="mb-7 mt-2 text-[15px] leading-[22px] text-muted-foreground">{t('appearance.subtitle')}</Text>

          <Heading className="mb-3 text-lg font-bold text-foreground">{t('appearance.theme.title')}</Heading>
          <VStack className="gap-2.5">
            {themeOptions.map((option) => {
              const selected = theme === option.value;
              return (
                <ChoiceOption
                  key={option.value}
                  label={option.label}
                  selected={selected}
                  selectedLabel={t('appearance.theme.selected')}
                  accessibilityLabel={t(
                    selected ? 'appearance.accessibility.themeOptionSelected' : 'appearance.accessibility.themeOption',
                    { label: option.label },
                  )}
                  onPress={() => void setTheme(option.value)}
                />
              );
            })}
          </VStack>
          <Text className="mt-3 text-[13px] text-muted-foreground">
            {t('appearance.theme.currentMode', { mode: t(`appearance.mode.${mode}`) })}
          </Text>

          <Heading className="mb-3 text-lg font-bold text-foreground">{t('appearance.language.title')}</Heading>
          <VStack className="gap-2.5">
            {languageOptions.map((option) => {
              const selected = language === option.code;
              return (
                <ChoiceOption
                  key={option.code}
                  label={option.label}
                  selected={selected}
                  selectedLabel={t('appearance.theme.selected')}
                  accessibilityLabel={t(
                    selected ? 'appearance.accessibility.languageOptionSelected' : 'appearance.accessibility.languageOption',
                    { label: option.label },
                  )}
                  onPress={() => void setLanguage(option.code as Language)}
                />
              );
            })}
          </VStack>
        </ScrollView>
      </SafeAreaView>
    </Box>
  );
}
