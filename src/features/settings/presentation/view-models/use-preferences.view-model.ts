import { useCallback, useEffect, useState } from 'react';

import { settingsModule } from '@/src/app.module';
import {
  ANSWER_STYLES,
  DEFAULT_PREFERENCES,
  type AnswerStyle,
} from '@/src/features/settings/domain/models/preferences';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';

/** Préférences de l'appareil et choix du style de réponse. */
export function usePreferencesViewModel() {
  const dialog = useDialog();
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
          dialog.alert(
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
  }, [dialog]);

  const openAnswerStylePicker = useCallback(() => setPickerVisible(true), []);
  const closeAnswerStylePicker = useCallback(() => setPickerVisible(false), []);

  const selectAnswerStyle = useCallback(
    async (answerStyle: AnswerStyle) => {
      setPickerVisible(false);
      setSaving(true);
      try {
        setPreferences(await settingsModule.updatePreferences.execute(preferences, { answerStyle }));
      } catch (error) {
        dialog.alert(
          'Enregistrement impossible',
          error instanceof Error ? error.message : 'La préférence n’a pas pu être enregistrée.',
        );
      } finally {
        setSaving(false);
      }
    },
    [dialog, preferences],
  );

  const setWifiOnly = useCallback(
    async (wifiOnly: boolean) => {
      setPreferences((current) => ({ ...current, wifiOnly }));
      try {
        setPreferences(await settingsModule.updatePreferences.execute(preferences, { wifiOnly }));
      } catch (error) {
        setPreferences((current) => ({ ...current, wifiOnly: !wifiOnly }));
        dialog.alert('Enregistrement impossible', error instanceof Error ? error.message : 'La préférence n’a pas pu être enregistrée.');
      }
    },
    [dialog, preferences],
  );

  return {
    setWifiOnly,
    preferences,
    busy: loading || saving,
    answerStyles: ANSWER_STYLES,
    pickerVisible,
    openAnswerStylePicker,
    closeAnswerStylePicker,
    selectAnswerStyle,
  };
}
