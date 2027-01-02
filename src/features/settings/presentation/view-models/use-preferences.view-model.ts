import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { settingsModule } from '@/src/app.module';
import {
  ANSWER_STYLES,
  DEFAULT_PREFERENCES,
  type AnswerStyle,
} from '@/src/features/settings/domain/models/preferences';

/** Préférences de l'appareil et choix du style de réponse. */
export function usePreferencesViewModel() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  useEffect(() => {
    let active = true;
    settingsModule.loadPreferences
      .execute()
      .then((value) => {
        if (active) setPreferences(value);
      })
      .catch((error: unknown) => {
        if (active) {
          Alert.alert(
            'Préférences indisponibles',
            error instanceof Error ? error.message : 'Impossible de lire les préférences locales.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openAnswerStylePicker = useCallback(() => setPickerVisible(true), []);
  const closeAnswerStylePicker = useCallback(() => setPickerVisible(false), []);

  const selectAnswerStyle = useCallback(
    async (answerStyle: AnswerStyle) => {
      setPickerVisible(false);
      setSaving(true);
      try {
        setPreferences(await settingsModule.updatePreferences.execute(preferences, { answerStyle }));
      } catch (error) {
        Alert.alert(
          'Enregistrement impossible',
          error instanceof Error ? error.message : 'La préférence n’a pas pu être enregistrée.',
        );
      } finally {
        setSaving(false);
      }
    },
    [preferences],
  );

  return {
    preferences,
    busy: loading || saving,
    answerStyles: ANSWER_STYLES,
    pickerVisible,
    openAnswerStylePicker,
    closeAnswerStylePicker,
    selectAnswerStyle,
  };
}
