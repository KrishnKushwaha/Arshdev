import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import DoorsSection from './components/DoorsSection';
import Room from './components/Room';
import About from './components/About';
import CTA from './components/CTA';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import Preloader from './components/Preloader';
import PullCord from './components/PullCord';
import EnquiryModal from './components/EnquiryModal';
import { SERVICES, serviceById, serviceByHash } from './data/works';
import { initLenis, scrollTo } from './lib/lenis';

export default function App() {
  const [activeDoorId, setActiveDoorId] = useState(null);
  const [roomService, setRoomService] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [siteReady, setSiteReady] = useState(false);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = initLenis();
    return () => {
      lenis?.destroy();
    };
  }, []);

  // Hash-based deep link management (#web, #video, #graphic, #app, #marketing)
  const syncFromHash = useCallback(() => {
    const hash = window.location.hash.replace('#', '');
    const matchedService = serviceByHash(hash);
    if (matchedService) {
      setActiveDoorId(matchedService.id);
      setRoomService(matchedService);
    } else {
      setActiveDoorId(null);
      setRoomService(null);
    }
  }, []);

  useEffect(() => {
    syncFromHash();
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [syncFromHash]);

  const handleSelectDoor = (doorId) => {
    const s = serviceById(doorId);
    if (!s) return;
    setActiveDoorId(s.id);
    try {
      window.history.pushState(null, '', `#${s.hash}`);
    } catch {
      window.location.hash = s.hash;
    }
    // Allow the 150ms lever press + 600ms spring swing (stiffness: 90, damping: 14) and light burst to play
    setTimeout(() => {
      setRoomService(s);
    }, 750);
  };

  const handleCloseRoom = () => {
    setRoomService(null);
    setActiveDoorId(null);
    try {
      window.history.pushState(null, '', '#works');
    } catch {
      window.location.hash = 'works';
    }
    // Return smoothly to the doors section
    setTimeout(() => {
      scrollTo('#works');
    }, 50);
  };

  const currentService = serviceById(activeDoorId);

  return (
    <div className={`min-h-screen relative ${siteReady ? 'ready' : ''}`}>
      {/* Preloader */}
      <Preloader onComplete={() => setSiteReady(true)} />

      {/* Tactile pull cord theme switch (top-right corner) */}
      <PullCord hide={Boolean(activeDoorId)} />

      {/* Sticky header navigation */}
      <Header
        onOpenBooking={() => setBookingModalOpen(true)}
        onSelectDoor={handleSelectDoor}
      />

      {/* Main single-page content */}
      <main id="main">
        {/* Hero with 3D FlipCalendar */}
        <Hero onOpenBooking={() => setBookingModalOpen(true)} />

        {/* Core feature: The 4 Doors Section */}
        <DoorsSection
          onSelectDoor={handleSelectDoor}
          activeDoorId={activeDoorId}
        />

        {/* Studio About Section */}
        <About />

        {/* Call to Action Banner */}
        <CTA onOpenBooking={() => setBookingModalOpen(true)} />
      </main>

      {/* Footer */}
      <Footer
        onSelectDoor={handleSelectDoor}
        onOpenBooking={() => setBookingModalOpen(true)}
      />

      {/* Circular scroll-progress Back to Top */}
      <BackToTop />

      {/* Full-screen interior Room overlay when a door is entered */}
      {roomService && (
        <Room
          service={roomService}
          onClose={handleCloseRoom}
        />
      )}

      {/* General Booking Modal */}
      <EnquiryModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
}
