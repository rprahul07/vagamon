import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { Spinner } from "./components/ui/Primitives";
import { useAuth } from "./hooks/useAuth";
import Home from "./pages/Home";

// Route-split everything below the landing page: the hero and its photography
// are what the first paint needs, and the account pages are dead weight for a
// visitor who never signs in.
const Stays = lazy(() => import("./pages/Stays"));
const StayDetail = lazy(() => import("./pages/StayDetail"));
const Experiences = lazy(() => import("./pages/Experiences"));
const ExperienceDetail = lazy(() => import("./pages/ExperienceDetail"));
const Places = lazy(() => import("./pages/Places"));
const PlaceDetail = lazy(() => import("./pages/PlaceDetail"));
const Trekking = lazy(() => import("./pages/Trekking"));
const Taxi = lazy(() => import("./pages/Taxi"));
const SignIn = lazy(() => import("./pages/SignIn"));
const Trips = lazy(() => import("./pages/Trips"));
const TripDetail = lazy(() => import("./pages/TripDetail"));
const Messages = lazy(() => import("./pages/Messages"));
const Chat = lazy(() => import("./pages/Chat"));
const Favourites = lazy(() => import("./pages/Favourites"));
const Notifications = lazy(() => import("./pages/Notifications"));
const ProfilePage = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

/** Every navigation starts at the top; without this the router keeps scroll. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

/** Sends signed-out visitors to sign-in, remembering where they were headed. */
function Protected({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="pt-40"><Spinner label="Checking your session…" /></div>;
  if (!session) return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

function Page({ children }: { children: ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.main>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />

      <div className="flex-1">
        <Suspense fallback={<div className="pt-40"><Spinner label="Loading…" /></div>}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Page><Home /></Page>} />
              <Route path="/stays" element={<Page><Stays /></Page>} />
              <Route path="/stays/:id" element={<Page><StayDetail /></Page>} />
              <Route path="/experiences" element={<Page><Experiences /></Page>} />
              <Route path="/experiences/:id" element={<Page><ExperienceDetail /></Page>} />
              <Route path="/places" element={<Page><Places /></Page>} />
              <Route path="/places/:id" element={<Page><PlaceDetail /></Page>} />
              <Route path="/trekking" element={<Page><Trekking /></Page>} />
              <Route path="/taxi" element={<Page><Taxi /></Page>} />
              <Route path="/signin" element={<Page><SignIn /></Page>} />

              <Route path="/trips" element={<Protected><Page><Trips /></Page></Protected>} />
              <Route path="/trips/:id" element={<Protected><Page><TripDetail /></Page></Protected>} />
              <Route path="/messages" element={<Protected><Page><Messages /></Page></Protected>} />
              <Route path="/messages/:bookingId" element={<Protected><Page><Chat /></Page></Protected>} />
              <Route path="/favourites" element={<Protected><Page><Favourites /></Page></Protected>} />
              <Route path="/notifications" element={<Protected><Page><Notifications /></Page></Protected>} />
              <Route path="/profile" element={<Protected><Page><ProfilePage /></Page></Protected>} />

              <Route path="*" element={<Page><NotFound /></Page>} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}
