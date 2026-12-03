import { useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { services } from "../data/services";
import SectionHeading from "../components/SectionHeading";
import ServiceCard from "../components/ServiceCard";

export default function Services({
  onDiscuss,
}: {
  onDiscuss: (name: string) => void;
}) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();

  function turnPage(nextPage: number) {
    if (nextPage < 0 || nextPage >= services.length || nextPage === page) return;
    setDirection(nextPage > page ? 1 : -1);
    setPage(nextPage);
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") {
      touchStart.current = { x: event.clientX, y: event.clientY };
    }
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.pointerType !== "touch") return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 55 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    turnPage(page + (deltaX < 0 ? 1 : -1));
  }

  const service = services[page];
  return (
    <section
      id="services"
      className="services-section section-space"
      aria-labelledby="services-title"
    >
      <div className="page-shell">
        <SectionHeading
          number="02"
          label="OUR EXPERTISE"
          title="What We Do"
          description="From the first idea to the final product, we build digital solutions that help businesses grow."
          id="services-title"
        />
        <div
          className="services-book"
          role="group"
          onPointerDown={startSwipe}
          onPointerUp={finishSwipe}
          onPointerCancel={() => {
            touchStart.current = null;
          }}
          aria-label="Services book. Swipe left or right to turn pages."
        >
          <div className="services-book-page">
            <div className="services-book-spine" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={service.id}
                className="services-page-turn"
                custom={direction}
                initial={{
                  rotateY: reduced ? 0 : direction > 0 ? -76 : 76,
                  opacity: reduced ? 1 : 0,
                }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{
                  rotateY: reduced ? 0 : direction > 0 ? 76 : -76,
                  opacity: reduced ? 1 : 0,
                }}
                transition={{
                  duration: reduced ? 0 : 0.48,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformOrigin: direction > 0 ? "left center" : "right center",
                }}
              >
                <ServiceCard
                  service={service}
                  index={page}
                  onDiscuss={onDiscuss}
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <nav className="services-book-navigation" aria-label="Service pages">
            <button
              className="services-book-arrow"
              type="button"
              aria-label="Previous service"
              onClick={() => turnPage(page - 1)}
              disabled={page === 0}
            >
              <ChevronLeft size={18} />
              <span>Previous</span>
            </button>
            <div className="services-book-pages" aria-label="Choose a service">
              {services.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Page ${index + 1}: ${item.name}`}
                  aria-current={index === page ? "page" : undefined}
                  className={index === page ? "is-current" : ""}
                  onClick={() => turnPage(index)}
                >
                  {String(index + 1).padStart(2, "0")}
                </button>
              ))}
            </div>
            <span className="services-book-count" aria-live="polite">
              {String(page + 1).padStart(2, "0")} /{" "}
              {String(services.length).padStart(2, "0")}
            </span>
            <button
              className="services-book-arrow"
              type="button"
              aria-label="Next service"
              onClick={() => turnPage(page + 1)}
              disabled={page === services.length - 1}
            >
              <span>Next</span>
              <ChevronRight size={18} />
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
}
