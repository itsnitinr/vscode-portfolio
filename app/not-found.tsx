import type { Metadata } from 'next';

import NotFoundView from '@/components/NotFoundView';

export const metadata: Metadata = {
  title: 'File Not Found',
};

export default function NotFound() {
  return <NotFoundView />;
}
