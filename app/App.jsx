import { useEffect, useState, Suspense, lazy } from "react";
import Lenis from "lenis";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// Analytics
import { Analytics } from "@vercel/analytics/react";

// Komponen Utama (Langsung di-load karena ada di paling atas)
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Footer from "./components/Footer";
import CustomCursor from "./components/CustomCursor";
import PageTransition from "./components/PageTransition";

// Komponen Bawah (Di-load secara Lazy / ditunda agar ringan)
const Works = lazy(() => import("./components/Works"));
const About = lazy(() => import("./components/About"));
const Contact = lazy(() => import("./components/Contact"));
const Showreel = lazy(() => import("./components/Showreel"));
const FloatingWhatsApp = lazy(() => import("./components/FloatingWhatsApp"));
const InstagramPreview = lazy(() => import("./components/InstagramPreview"));
const QuoteBuilder = lazy(() => import("./components/QuoteBuilder"));
const AvailabilityCalendar = lazy(() => import("./components/AvailabilityCalendar"));

// Pages (Di-load secara Lazy)
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));

function Home({ setIsPreviewOpen }) {
  const [date, setDate] = useState("");

  return (
    <PageTransition>
      <Hero />

      <Suspense fallback={null}>
        <Works setIsPreviewOpen={setIsPreviewOpen} />
        <Showreel />
        <About />
        <InstagramPreview />
        <AvailabilityCalendar onPick={setDate} />
        <QuoteBuilder date={date} />
        <Contact />
        <FloatingWhatsApp />
      </Suspense>
    </PageTransition>
  );
}

function App() {
  const location = useLocation();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Smooth Scroll Initialization (Lenis)
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    let animationFrameId;

    const raf = (time) => {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    };

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, []);

  // Handling Scroll to Section on Route Change
  useEffect(() => {
    if (location.pathname === "/" && location.state?.scrollTo) {
      const targetId = location.state.scrollTo;

      setTimeout(() => {
        const element = document.getElementById(targetId);

        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 120);
    }
  }, [location]);

    return (
    <>
      <CustomCursor />
      <Navbar isPreviewOpen={isPreviewOpen} />

      <main style={{ minHeight: "100vh" }}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={<Home setIsPreviewOpen={setIsPreviewOpen} />}
          />
          <Route
            path="/project/:slug"
            element={
              <PageTransition>
                <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
                  <ProjectDetail />
                </Suspense>
              </PageTransition>
            }
          />
        </Routes>
      </AnimatePresence>
      </main>
      
      <Footer />
      <Analytics />
    </>
  );
}

export default App;