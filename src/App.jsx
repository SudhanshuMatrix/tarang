import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import JerseySection from './components/JerseySection';
import TextImagesSlider from './components/TextImagesSlider';
import PrizeTrophySection from './components/PrizeTrophySection';
import EventsSection from './components/EventsSection';
import PrincipalSection from './components/PrincipalSection';
import FacultyCoordinators from './components/FacultyCoordinators';
import StudentCoordinators from './components/StudentCoordinators';
import TeamPage from './pages/TeamPage';
import RegistrationPage from './pages/RegistrationPage';
import ParticipantPortal from './pages/ParticipantPortal';
import AdminPage from './pages/AdminPage';
import JerseyOrderPage from './pages/JerseyOrderPage';
import Footer from './components/Footer';
import RegistrationModal from './components/RegistrationModal';
import FootballLoader from './components/FootballLoader';
import MaintenanceScreen from './components/MaintenanceScreen';
import { portalAudio } from './utils/portalAudio';
import { useSiteSettings } from './utils/useSiteSettings';

function getRouteFromLocation() {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/admin' || path.startsWith('/admin/') || hash.includes('admin')) return 'admin';
  if (path === '/participant' || path.startsWith('/participant/') || path === '/login' || hash.includes('participant') || hash.includes('login') || hash.includes('my-events')) return 'participant';
  if (path === '/team' || path.startsWith('/team/') || hash.includes('team')) return 'team';
  if (path === '/register' || path.startsWith('/register/') || hash.includes('register')) return 'register';
  if (path === '/jersey' || path.startsWith('/jersey/') || hash.includes('jersey')) return 'jersey';
  return 'home';
}

function App() {
  const { settings, refreshSettings } = useSiteSettings();
  const [currentPage, setCurrentPage] = useState(getRouteFromLocation);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('REGISTER');
  const [selectedSport, setSelectedSport] = useState('Cricket');
  const [participantUser, setParticipantUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tarang_participant_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Page loading & Portal sound orchestration
  // Loader ONLY runs on the HOME page on initial landing; never on /register, /team, /participant, /admin
  const [hasFinishedLoader, setHasFinishedLoader] = useState(() => {
    return getRouteFromLocation() !== 'home';
  });
  const [isPageLoading, setIsPageLoading] = useState(() => {
    return getRouteFromLocation() === 'home';
  });
  const [isPortalReady, setIsPortalReady] = useState(() => {
    return getRouteFromLocation() !== 'home';
  });

  useEffect(() => {
    if (getRouteFromLocation() !== 'home') {
      setIsPageLoading(false);
      setIsPortalReady(true);
      return;
    }

    const handleReady = () => {
      // Allow realistic bounce presentation before smoothly fading out
      setTimeout(() => {
        setIsPageLoading(false);
      }, 1000);
    };

    if (document.readyState === 'complete') {
      handleReady();
    } else {
      window.addEventListener('load', handleReady, { once: true });
      const fallbackTimer = setTimeout(handleReady, 2500);
      return () => {
        window.removeEventListener('load', handleReady);
        clearTimeout(fallbackTimer);
      };
    }
  }, []);

  // When changing pages away from home, immediately disable and stop portal audio
  useEffect(() => {
    if (currentPage !== 'home') {
      portalAudio.setEnabled(false);
    }
  }, [currentPage]);

  // Logout participant
  const handleLogoutParticipant = () => {
    localStorage.removeItem('tarang_participant_user');
    setParticipantUser(null);
  };

  // Sync route with URL pathname & hash for browser back/forward and direct links
  useEffect(() => {
    const handleLocationChange = () => {
      const page = getRouteFromLocation();
      setCurrentPage(page);
      if (page !== 'home') {
        portalAudio.setEnabled(false);
      }
      if (page === 'home') {
        const hash = window.location.hash;
        if (hash && hash !== '#home') {
          setTimeout(() => {
            const el = document.querySelector(hash);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 60);
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);

    // Global print mode handler to guarantee 100% pure white backgrounds
    const handleBeforePrint = () => {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '#ffffff';
      document.documentElement.style.colorScheme = 'light';
      document.body.style.backgroundColor = '#ffffff';
      document.body.style.color = '#000000';
    };
    const handleAfterPrint = () => {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '';
      document.documentElement.style.colorScheme = '';
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  const handleNavigate = (page, sectionHref = '#home') => {
    if (page !== 'home') {
      portalAudio.setEnabled(false);
    }
    if (page === 'admin') {
      setCurrentPage('admin');
      window.history.pushState({}, '', '/admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (page === 'jersey') {
      setCurrentPage('jersey');
      window.history.pushState({}, '', '/jersey');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (page === 'team') {
      setCurrentPage('team');
      if (window.location.pathname.startsWith('/admin')) {
        window.history.pushState({}, '', '/#team');
      } else {
        window.location.hash = '#team';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (page === 'register') {
      setCurrentPage('register');
      if (window.location.pathname.startsWith('/admin')) {
        window.history.pushState({}, '', '/#register');
      } else {
        window.location.hash = '#register';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (page === 'participant') {
      setCurrentPage('participant');
      if (window.location.pathname.startsWith('/admin')) {
        window.history.pushState({}, '', '/#participant');
      } else {
        window.location.hash = '#participant';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentPage('home');
      if (window.location.pathname.startsWith('/admin')) {
        window.history.pushState({}, '', '/' + (sectionHref || '#home'));
      } else {
        window.location.hash = sectionHref;
      }
      setTimeout(() => {
        if (!sectionHref || sectionHref === '#home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const el = document.querySelector(sectionHref);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      }, 60);
    }
  };

  const handleRegisterForSport = (sportName = 'Cricket') => {
    portalAudio.setEnabled(false);
    setSelectedSport(sportName);
    setCurrentPage('register');
    window.location.hash = '#register';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModal = (tab = 'REGISTER', sport = 'Cricket') => {
    if (tab === 'REGISTER') {
      handleRegisterForSport(sport || 'Cricket');
    } else {
      setModalTab(tab);
      if (sport) setSelectedSport(sport);
      setModalOpen(true);
    }
  };

  // Maintenance Mode Guard: If active, public visitors see MaintenanceScreen.
  // Admin panel remains accessible at /admin or by clicking the coordinator desk link.
  if (settings.maintenanceMode && currentPage !== 'admin') {
    return (
      <MaintenanceScreen
        onGoToAdmin={() => handleNavigate('admin')}
        onRefresh={refreshSettings}
      />
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#030305] text-white selection:bg-amber-500 selection:text-black print:min-h-0 print:bg-white print:bg-none">
      {/* 0. Football Bouncing Page Loader: ONLY on HOME page, NOT for register or other sections/pages */}
      {currentPage === 'home' && !hasFinishedLoader && (
        <FootballLoader
          isLoading={isPageLoading}
          onStartPortal={() => setIsPortalReady(true)}
          onFinished={() => {
            setHasFinishedLoader(true);
            setIsPortalReady(true);
          }}
        />
      )}

      {/* 1. Global Navigation Bar with TEAM and REGISTER links */}
      {currentPage !== 'admin' && currentPage !== 'jersey' && (
        <Navbar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onOpenModal={handleOpenModal}
          participantUser={participantUser}
          onOpenParticipantPortal={() => handleNavigate('participant')}
        />
      )}

      {/* 2. Main View Router */}
      {currentPage === 'admin' ? (
        /* ── CENTRAL REGISTRATION ADMIN CONTROL PORTAL ── */
        <AdminPage onBackToHome={() => handleNavigate('home', '#home')} />
      ) : currentPage === 'jersey' ? (
        /* ── JERSEY ORDER & PAYMENT PAGE ── */
        <JerseyOrderPage onBack={() => handleNavigate('home', '#jersey')} />
      ) : currentPage === 'participant' ? (
        /* ── DEDICATED PARTICIPANT PORTAL & MY REGISTERED EVENTS ── */
        <ParticipantPortal
          participantUser={participantUser}
          onLoginSuccess={(user) => {
            setParticipantUser(user);
          }}
          onLogout={handleLogoutParticipant}
          onNavigateToRegister={handleRegisterForSport}
          onBackToHome={() => handleNavigate('home', '#home')}
        />
      ) : currentPage === 'team' ? (
        /* ── DEDICATED TEAM / COORDINATORS PAGE ── */
        <div
          className="relative w-full bg-cover bg-center md:bg-fixed min-h-screen"
          style={{
            backgroundImage: "url('/dark-waves-bg.png')",
            backgroundColor: '#02050d',
          }}
        >
          <div className="absolute inset-0 bg-[#020612]/85 backdrop-blur-[1px] pointer-events-none" />
          <TeamPage
            onBackToHome={() => handleNavigate('home', '#home')}
            onOpenModal={handleOpenModal}
          />
        </div>
      ) : currentPage === 'register' ? (
        /* ── DEDICATED EVENT REGISTRATION PAGE ── */
        <div
          className="relative w-full bg-[#02050d] bg-cover bg-center md:bg-fixed min-h-screen print:bg-none print:min-h-0 print:p-0 print:m-0 print:bg-white"
          style={{
            backgroundImage: "url('/dark-waves-bg.png')",
          }}
        >
          <div className="absolute inset-0 bg-[#020612]/85 backdrop-blur-[1px] pointer-events-none print:hidden" />
          <RegistrationPage
            initialSport={selectedSport}
            onBackToEvents={() => handleNavigate('home', '#events')}
            onBackToHome={() => handleNavigate('home', '#home')}
            participantUser={participantUser}
            onRequireLogin={() => handleNavigate('participant')}
            onNavigateToMyEvents={() => handleNavigate('participant')}
          />
        </div>
      ) : (
        /* ── MAIN HOME ARENA LANDING PAGE ── */
        <>
          {/* Hero Section with Dr. Strange Portal & 1-Row Info Bar */}
          <HeroSection onOpenModal={handleOpenModal} isPageReady={isPortalReady} />

          {/* Post-Hero Sections Container with "Minimal Dark Horizon Waves" Background */}
          <div
            className="relative w-full bg-cover bg-center md:bg-fixed"
            style={{
              backgroundImage: "url('/dark-waves-bg.png')",
              backgroundColor: '#02050d',
            }}
          >
            <div className="absolute inset-0 bg-[#020612]/80 backdrop-blur-[1px] pointer-events-none" />

            <div className="relative z-10">
              {/* About Section (3 paragraphs) */}
              <AboutSection />

              {/* Official Tournament Jersey Section */}
              <JerseySection
                onRegister={() => handleNavigate('jersey')}
                onOrderJersey={() => handleNavigate('jersey')}
                isJerseyPurchaseOpen={settings.jerseyPurchase}
              />

              {/* Visual Reel & Carousel Slider */}
              <TextImagesSlider />

              {/* Best Department Championship Trophy & Scoring System */}
              <PrizeTrophySection onExploreEvents={() => handleNavigate('home', '#events')} />

              {/* Events Section (all 12 disciplines loaded from JSON) */}
              <EventsSection
                onSelectEventForRegister={handleRegisterForSport}
                participantUser={participantUser}
                isRegistrationOpen={settings.eventRegistration}
              />

              {/* Chief Patron & Principal */}
              <PrincipalSection />

              {/* Faculty Sports Council (Teachers) */}
              <FacultyCoordinators />

              {/* Student Sports Conveners (Selective students where showOnHome === true) */}
              <StudentCoordinators
                showOnlyFeatured={true}
                onNavigate={handleNavigate}
              />

            </div>
          </div>
        </>
      )}

      {/* 3. Global Footer with SudhanshuCredit */}
      {currentPage !== 'admin' && <Footer onNavigate={handleNavigate} />}

      {/* 4. Fallback Tournament Modal (for info/connect queries) */}
      <RegistrationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialTab={modalTab}
        initialSport={selectedSport}
      />
    </div>
  );
}

export default App;
