import { useCallback, useState } from 'react';

import type { Attachment } from '@/src/features/chat/domain/models/turn';
import { useDocumentPicker, type SchoolResource } from '@/src/features/documents';

/** Zone de saisie : document joint (choisi dans la médiathèque) et envoi. */
export function useComposerViewModel(onSend: (question: string, attachment?: Attachment) => void) {
  const picker = useDocumentPicker();
  const [attachment, setAttachment] = useState<Attachment | undefined>();

  const selectDocument = useCallback(
    (document: SchoolResource) => {
      setAttachment({ documentId: document.id, documentName: document.nom });
      picker.close();
    },
    [picker],
  );

  const removeAttachment = useCallback(() => setAttachment(undefined), []);

  const send = useCallback(
    (question: string) => {
      onSend(question, attachment);
      setAttachment(undefined);
    },
    [attachment, onSend],
  );

  return { picker, attachment, selectDocument, removeAttachment, send };
}
