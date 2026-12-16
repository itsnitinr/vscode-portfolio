'use client';

import { useEffect } from 'react';

import EditorMessage, {
  EditorMessageButton,
  EditorMessageLink,
} from '@/components/EditorMessage';
import { log } from '@/lib/output';

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
    log(`Editor failed to open: ${error.message}`, 'error');
  }, [error]);

  return (
    <EditorMessage
      severity="error"
      message="The editor could not be opened due to an unexpected error."
      detail={error.digest ? `${error.message} (${error.digest})` : error.message}
    >
      <EditorMessageButton onClick={() => retry()} primary>
        Try Again
      </EditorMessageButton>
      <EditorMessageLink href="/">Open home.tsx</EditorMessageLink>
    </EditorMessage>
  );
}
