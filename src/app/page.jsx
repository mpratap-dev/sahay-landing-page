import React from 'react';
import SiteLayout from '../components/layout/SiteLayout/SiteLayout';
import Hero from '../components/sections/Hero/Hero';
import TrustedSources from '../components/sections/TrustedSources/TrustedSources';
import WhyZahayy from '../components/sections/WhyZahayy/WhyZahayy';
import AppShowcase from '../components/sections/AppShowcase/AppShowcase';
import ScreenCarousel from '../components/sections/ScreenCarousel/ScreenCarousel';
import HowItWorks from '../components/sections/HowItWorks/HowItWorks';
import Vision from '../components/sections/Vision/Vision';
import FAQ from '../components/sections/FAQ/FAQ';
import DownloadApp from '../components/sections/DownloadApp/DownloadApp';

export default function HomePage() {
  return (
    <SiteLayout mainId="top">
      <Hero />
      <TrustedSources />
      <WhyZahayy />
      <AppShowcase />
      <ScreenCarousel />
      <HowItWorks />
      <Vision />
      <FAQ />
      <DownloadApp />
    </SiteLayout>
  );
}
