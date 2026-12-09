import { useTranslation } from 'react-i18next';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { AudienceSection } from '../components/AudienceSection';
import { ClosingSection } from '../components/ClosingSection';
import { GuideSection } from '../components/GuideSection';
import { HeroSection } from '../components/HeroSection';
import { JourneySection } from '../components/JourneySection';
import { LandingFooter } from '../components/LandingFooter';
import { LandingHeader } from '../components/LandingHeader';
import { PrivacySection } from '../components/PrivacySection';

/** The product page signed-out visitors meet at the site root; every call to action leads to sign-up or sign-in. */
export default function LandingPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('landing.title'));

  return (
    <div className="min-h-dvh overflow-x-clip">
      <LandingHeader />
      <main>
        <HeroSection />
        <JourneySection />
        <AudienceSection />
        <PrivacySection />
        <GuideSection />
        <ClosingSection />
      </main>
      <LandingFooter />
    </div>
  );
}
