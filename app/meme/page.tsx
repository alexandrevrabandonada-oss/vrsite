import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: "Gerador de Memes",
  description: "Crie memes no navegador e baixe em PNG."
}

import MemeClient from './MemeClient';

export default function Page() {
  return <MemeClient />;
}