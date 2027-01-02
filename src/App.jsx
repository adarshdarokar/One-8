import React, { useState, useCallback, useEffect, Suspense, lazy } from 'react';
import Loader from './components/Loader.jsx';
import { QuickViewProvider } from './context/QuickViewContext.jsx';
import { initGlobalHaptics } from './utils/haptic.js';

const Navbar = lazy(() => import('./components/Navbar.jsx'));
const Hero = lazy(() => import('./components/Hero.jsx'));
const WardrobeSection = lazy(() => import('./components/WardrobeSection.jsx'));
const CollectionSection = lazy(() => import('./components/CollectionSection.jsx'));
const CricketCollection = lazy(() => import('./components/CricketCollection.jsx'));
const ElevateEveryday = lazy(() => import('./components/ElevateEveryday.jsx'));
const CricketCampaign = lazy(() => import('./components/CricketCampaign.jsx'));
const Footer = lazy(() => import('./components/Footer.jsx'));
const BackgroundWatermark = lazy(() => import('./components/BackgroundWatermark.jsx'));
const ProductQuickViewModal = lazy(() => import('./components/ProductQuickViewModal.jsx'));

function App() {
const [isLoaded, setIsLoaded] = useState(false);
const [showHero, setShowHero] = useState(false);
const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);

useEffect(() => initGlobalHaptics(), []);

const handleStartTransition = useCallback(() => setShowHero(true), []);
const handleLoaded = useCallback(() => setIsLoaded(true), []);

return (
<>
{!isLoaded && (
<Loader
onStartTransition={handleStartTransition}
onLoaded={handleLoaded}
/>
)}

  <QuickViewProvider>
    <Suspense fallback={null}>
      <main
        id="app-container"
        className={showHero ? 'visible' : 'hidden'}
      >
        <Navbar isLoaded={showHero} onSearchOverlayChange={setSearchOverlayOpen} />
        <Hero isLoaded={showHero} isPaused={searchOverlayOpen} />
        <WardrobeSection />
        <CollectionSection />
        <CricketCollection />
        <ElevateEveryday />
        <CricketCampaign />
        <Footer />
        <BackgroundWatermark />
      </main>
      <ProductQuickViewModal />
    </Suspense>
  </QuickViewProvider>
</>

);
}

export default App;