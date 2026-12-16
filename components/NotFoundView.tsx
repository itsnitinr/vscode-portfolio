'use client';

import { usePathname } from 'next/navigation';

import EditorMessage, {
  EditorMessageButton,
  EditorMessageLink,
} from '@/components/EditorMessage';
import { openPalette } from '@/lib/workbench';

const NotFoundView = () => {
  const pathname = usePathname();
  return (
    <EditorMessage
      severity="error"
      message="The editor could not be opened because the file was not found."
      detail={pathname}
    >
      <EditorMessageLink href="/" primary>
        Open home.tsx
      </EditorMessageLink>
      <EditorMessageButton onClick={() => openPalette('files')}>
        Go to File…
      </EditorMessageButton>
    </EditorMessage>
  );
};

export default NotFoundView;
