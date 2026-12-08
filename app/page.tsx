import { FirebaseProvider } from '@/components/FirebaseProvider';
import { SpecwrightWorkspace } from '@/components/SpecwrightWorkspace';

export default function HomePage() {
  return (
    <FirebaseProvider>
      <SpecwrightWorkspace />
    </FirebaseProvider>
  );
}
