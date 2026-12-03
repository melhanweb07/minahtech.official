import { useCallback, useRef, useState } from "react";
import {
  LazyMotion,
  domAnimation,
  MotionConfig,
  m as motion,
  useReducedMotion,
} from "framer-motion";
import Navbar from "./components/Navbar";
import Projects from "./sections/Projects";
import Services from "./sections/Services";
import About from "./sections/About";
import Testimonials from "./sections/Testimonials";
import Contact from "./sections/Contact";
import Admin from "./sections/Admin";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import PondRipple from "./components/PondRipple";
import IntroVideo, {
  markIntroSeen,
  shouldShowIntro,
} from "./components/IntroVideo";

export default function App() {
  const [selectedService, setSelectedService] = useState({ name: "" });
  const reduced = useReducedMotion();
  const isAdminRoute = window.location.pathname.replace(/\/+$/, "") === "/admin";
  const mainRef = useRef<HTMLElement>(null);
  const [introVisible, setIntroVisible] = useState(() =>
    !isAdminRoute && shouldShowIntro(reduced),
  );
  const finishIntro = useCallback(() => {
    markIntroSeen();
    setIntroVisible(false);
    window.requestAnimationFrame(() => mainRef.current?.focus());
  }, []);
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        {isAdminRoute ? (
          <Admin />
        ) : (
          <>
            <motion.div
              className="site-content"
              aria-hidden={introVisible}
              inert={introVisible}
              initial={
                introVisible
                  ? { opacity: 0, y: 12, scale: 0.995 }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: reduced ? 0 : 0.85,
                delay: introVisible && !reduced ? 0.12 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <a className="skip-link" href="#main-content">
                Skip to content
              </a>
              <motion.div
                className="page-load-line"
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 1 }}
                animate={{ scaleX: 1, opacity: 0 }}
                transition={{
                  scaleX: { duration: reduced ? 0 : 0.65 },
                  opacity: { delay: reduced ? 0 : 0.65, duration: 0.25 },
                }}
              />
              <Navbar />
              <main ref={mainRef} id="main-content" tabIndex={-1}>
                <Projects />
                <Services onDiscuss={(name) => setSelectedService({ name })} />
                <About />
                <Testimonials />
                <Contact selectedService={selectedService} />
              </main>
              <Footer />
              <aside aria-label="Quick contact">
                <WhatsAppButton />
              </aside>
            </motion.div>
            <PondRipple />
            <IntroVideo open={introVisible} onComplete={finishIntro} />
          </>
        )}
      </MotionConfig>
    </LazyMotion>
  );
}
