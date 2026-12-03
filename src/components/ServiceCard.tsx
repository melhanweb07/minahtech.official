import { m as motion, useReducedMotion } from "framer-motion";
import {
  AppWindow,
  ArrowUpRight,
  Check,
  Code2,
  Globe2,
  Layers3,
  PenTool,
  Smartphone,
} from "lucide-react";
import type { Service } from "../data/types";

const icons = {
  globe: Globe2,
  app: AppWindow,
  phone: Smartphone,
  layers: Layers3,
  code: Code2,
  pen: PenTool,
};

export default function ServiceCard({
  service,
  index,
  onDiscuss,
}: {
  service: Service;
  index: number;
  onDiscuss: (name: string) => void;
}) {
  const Icon = icons[service.icon];
  const reduced = useReducedMotion();
  return (
    <motion.article
      className="service-item service-book-spread"
      initial={{ opacity: 0, y: reduced ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: reduced ? 0 : 0.08 }}
    >
      <div className="service-book-left">
        <div className="service-top">
          <Icon size={29} strokeWidth={1.3} />
          <span>0{index + 1}</span>
        </div>
        <p className="service-book-kicker">MINAH TECH / OUR EXPERTISE</p>
        <h3>{service.name}</h3>
        <p className="service-description">{service.description}</p>
        <div className="service-book-footer">
          <span>DIGITAL SERVICES</span>
          <span>{String(index + 1).padStart(2, "0")} — 06</span>
        </div>
      </div>
      <div
        className="service-book-right service-details"
        id={`service-${service.id}`}
        aria-label={`${service.name} details`}
      >
        <div>
          <div className="service-detail-block">
            <h4>What we do</h4>
            <ul className="service-point-list">
              {service.details.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="service-detail-block service-impact">
            <h4>How it helps your business</h4>
            <ul className="service-point-list">
              {service.businessImpact.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <h4 className="service-deliverables-heading">Included</h4>
          <ul className="service-deliverables">
            {service.deliverables.map((item) => (
              <li key={item}>
                <Check size={13} />
                {item}
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            className="text-link"
            onClick={() => onDiscuss(service.name)}
          >
            Let's talk about it <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
