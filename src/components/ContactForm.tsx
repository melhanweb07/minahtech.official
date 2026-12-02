import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import { company } from "../data/company";
import { services } from "../data/services";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

type Fields = {
  name: string;
  business: string;
  email: string;
  phone: string;
  service: string;
  message: string;
};
type Status = "idle" | "sending" | "success" | "error";
const empty: Fields = {
  name: "",
  business: "",
  email: "",
  phone: "",
  service: "",
  message: "",
};

function validate(values: Fields) {
  const errors: Partial<Record<keyof Fields, string>> = {};
  if (values.name.trim().length < 2)
    errors.name = "Please enter your full name (at least 2 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  const digits = values.phone.replace(/\D/g, "");
  if (
    !/^\+?[\d\s().-]+$/.test(values.phone.trim()) ||
    digits.length < 7 ||
    digits.length > 15
  )
    errors.phone =
      "Please enter a valid phone number, including your country code.";
  if (!values.service)
    errors.service =
      'Please select a service or choose "Let\'s figure it out".';
  if (values.message.trim().length < 20)
    errors.message =
      "Tell us a little more about your project (at least 20 characters).";
  return errors;
}

export default function ContactForm({
  selectedService,
}: {
  selectedService: { name: string };
}) {
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>(
    {},
  );
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (selectedService.name) {
      setValues((current) => ({ ...current, service: selectedService.name }));
      setErrors((current) => ({ ...current, service: undefined }));
    }
  }, [selectedService]);
  function update(field: keyof Fields, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field])
      setErrors((current) => ({ ...current, [field]: undefined }));
    if (status !== "idle" && status !== "sending") setStatus("idle");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus("idle");
      const firstField = Object.keys(nextErrors)[0];
      (
        form.current?.elements.namedItem(firstField) as HTMLElement | null
      )?.focus();
      return;
    }
    setStatus("sending");
    setFeedback("");
    try {
      await addDoc(collection(db, "messages"), {
        name: values.name.trim(),
        business: values.business.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        service: values.service,
        message: values.message.trim(),
        createdAt: serverTimestamp(),
        status: "new",
      });
      setStatus("success");
      setValues(empty);
      setFeedback(
        "Thank you for reaching out. Your enquiry has been sent to MINAH TECH. We look forward to discussing your project.",
      );
    } catch (error) {
      console.error("Could not save contact enquiry to Firebase.", error);
      setStatus("error");
      setFeedback(
        "We couldn't save your enquiry. Your details are still here—please try again or email us directly.",
      );
    }
  }

  const errorMessage = (name: keyof Fields) =>
    errors[name] ? (
      <span className="field-error" id={`${name}-error`}>
        {errors[name]}
      </span>
    ) : null;
  const inputProps = (name: keyof Fields) => ({
    id: name,
    name,
    value: values[name],
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: (event: { target: { value: string } }) =>
      update(name, event.target.value),
  });

  return (
    <form ref={form} className="contact-form" onSubmit={submit} noValidate>
      <fieldset disabled={status === "sending"}>
        <legend className="sr-only">Tell us about your project</legend>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="name">
              Full Name <span>*</span>
            </label>
            <input
              {...inputProps("name")}
              placeholder="Your name"
              autoComplete="name"
              required
              maxLength={100}
            />
            {errorMessage("name")}
          </div>
          <div className="form-field">
            <label htmlFor="business">
              Business / Company <span className="optional">(optional)</span>
            </label>
            <input
              {...inputProps("business")}
              placeholder="Your company"
              autoComplete="organization"
              maxLength={120}
            />
          </div>
          <div className="form-field">
            <label htmlFor="email">
              Email Address <span>*</span>
            </label>
            <input
              {...inputProps("email")}
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
              maxLength={254}
            />
            {errorMessage("email")}
          </div>
          <div className="form-field">
            <label htmlFor="phone">
              Phone Number <span>*</span>
            </label>
            <input
              {...inputProps("phone")}
              type="tel"
              placeholder="+91 98765 43210"
              autoComplete="tel"
              required
              maxLength={30}
            />
            {errorMessage("phone")}
          </div>
          <div className="form-field full-width">
            <label htmlFor="service">
              Service Required <span>*</span>
            </label>
            <select {...inputProps("service")} required>
              <option value="" disabled>
                Select a service
              </option>
              {services.map((service) => (
                <option key={service.id} value={service.name}>
                  {service.name}
                </option>
              ))}
              <option value="Let's figure it out">Let's figure it out</option>
            </select>
            {errorMessage("service")}
          </div>
          <div className="form-field full-width">
            <label htmlFor="message">
              Project Description <span>*</span>
            </label>
            <textarea
              {...inputProps("message")}
              placeholder="A little about your idea, your goals, and what you have in mind..."
              rows={4}
              minLength={20}
              maxLength={3000}
              required
            />
            {errorMessage("message")}
          </div>
        </div>
        <button
          className="button button-primary form-submit"
          type="submit"
          disabled={status === "sending"}
          aria-busy={status === "sending"}
        >
          {status === "sending" ? (
            <>
              <LoaderCircle size={18} className="loading-icon" /> Sending your
              enquiry...
            </>
          ) : (
            <>
              Let's Discuss Your Project <ArrowUpRight size={18} />
            </>
          )}
        </button>
      </fieldset>
      <p className="form-privacy">
        Your details are stored securely and only the authorised MINAH TECH admin can view enquiries.
      </p>
      <div aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <div className="form-feedback">
            <CheckCircle2 size={24} />
            <div>
              <h3>Let's build something meaningful.</h3>
              <p>{feedback}</p>
            </div>
          </div>
        )}
        {status === "error" && (
          <div className="form-feedback is-error" role="alert">
            <div>
              <h3>Your enquiry has not been sent.</h3>
              <p>{feedback}</p>
              <a href={`mailto:${company.email}`} className="text-link">
                Send by email instead <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
