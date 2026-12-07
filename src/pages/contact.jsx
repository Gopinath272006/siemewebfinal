import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SeoHead from "../components/SeoHead";
import TurnstileWidget from "../components/TurnstileWidget";
import { siteConfig } from "../config/site";
import { RippleButton } from "../components/ui/ripple-button";
import { trackEvent } from "../lib/analytics";
import { getStoredUtmParams } from "../lib/utm";

const supportChannels = [
  {
    title: "Product support",
    description:
      "Guidance for LVORA, SIEME SPACE, SIEME BEE, and SIEME STORE products.",
  },
  {
    title: "Warranty",
    description: "Hardware coverage, replacements, and service claims.",
  },
  {
    title: "Technical support",
    description: "Integration, deployment, and troubleshooting assistance.",
  },
  {
    title: "General enquiries",
    description: "Partnerships, press, and general company questions.",
  },
];

const productOptions = [
  "LVORA (Healthcare)",
  "SPACE (Private Meetings & HR)",
  "BEE (Enterprise ERP)",
  "INTELLIGENT CONSUMER PRODUCTS (Waitlist)",
  "SIEME Intelligence",
  "Careers / Recruitment",
  "General Enquiry",
];

const teamSizeOptions = ["1–10", "11–50", "51–200", "201–1000", "1000+"];

const contactDetails = [
  { label: "Email", value: siteConfig.contact.email },
  {
    label: "Phone",
    value: siteConfig.contact.phone || siteConfig.contact.phonePlaceholderNotice,
  },
  {
    label: "Office Address",
    value: siteConfig.contact.address || siteConfig.contact.addressPlaceholderNotice,
  },
];

export default function Contact() {
  const [searchParams] = useSearchParams();
  const topic = searchParams.get("topic") || "";
  const prefillEmail = searchParams.get("email") || "";

  const [formData, setFormData] = useState({
    name: "",
    email: prefillEmail,
    company: "",
    phone: "",
    productInterest: topic || "",
    teamSize: "",
    message: topic ? `Inquiry regarding: ${topic}\n` : "",
    consentGiven: true,
    honeypot: "",
  });
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (topic || prefillEmail) {
      setFormData((prev) => ({
        ...prev,
        email: prefillEmail || prev.email,
        productInterest: topic || prev.productInterest,
        message: topic ? `Inquiry regarding: ${topic}\n` : prev.message,
      }));
      setSubmitted(false);
      setErrorMessage("");
    }
  }, [topic, prefillEmail]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const selectSupportTopic = (supportTitle) => {
    setFormData((prev) => ({
      ...prev,
      productInterest: supportTitle,
      message: `${supportTitle}: `,
    }));
    setSubmitted(false);
    setErrorMessage("");
    document
      .getElementById("schedule-demo")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitted(false);
    setErrorMessage("");

    const isWaitlist =
      topic.startsWith("Waitlist:") ||
      formData.productInterest.includes("Waitlist");
    const isCareer =
      topic.startsWith("Career:") ||
      topic === "Recruitment" ||
      formData.productInterest.includes("Careers");
    const type = isWaitlist
      ? "waitlist"
      : isCareer
        ? "career"
        : topic
          ? "demo"
          : "contact";
    const utm = getStoredUtmParams();

    try {
      const payload = {
        type,
        name: formData.name,
        email: formData.email,
        company: formData.company,
        phone: formData.phone,
        message: formData.message,
        topic: topic || formData.productInterest,
        productInterest: formData.productInterest,
        teamSize: formData.teamSize,
        sourceRoute: "/contact",
        consentGiven: formData.consentGiven,
        turnstileToken,
        honeypot: formData.honeypot,
        utm,
      };

      const endpoint = type === "demo" ? "/api/demo" : "/api/contact";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(
          data.error ||
          `Unable to submit right now. Please email ${siteConfig.contact.email}.`
        );
        return;
      }

      trackEvent(isWaitlist ? "waitlist_join" : "contact_submit", {
        topic: topic || formData.productInterest,
      });
      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        company: "",
        phone: "",
        productInterest: "",
        teamSize: "",
        message: "",
        consentGiven: true,
        honeypot: "",
      });
    } catch {
      setErrorMessage(
        `Network error while sending your request. Please try again or email ${siteConfig.contact.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact"
        description="Contact SIEME, sign up for early access, or schedule a tailored demo for LVORA, SPACE, BEE, or Intelligent Consumer Products."
        path="/contact"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />
      <div className="px-6 sm:px-8 lg:px-12 py-10 lg:py-12 space-y-10 max-w-7xl mx-auto">
        {/* Header */}
        <section className="animate-fade-in-up">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-600 font-semibold">
            Contact
          </p>
          <h1 className="mt-2 text-4xl sm:text-5xl lg:text-6xl leading-[1.06] text-zinc-950 animate-text-reveal">
            Let&apos;s talk
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 max-w-2xl animate-text-reveal-delay">
            Reach out for support, sales, partnerships, sign up, or a tailored walkthrough.
          </p>
        </section>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Schedule Demo Form */}
          <section
            id="schedule-demo"
            className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-8 scroll-mt-20"
          >
            <h2 className="text-2xl sm:text-3xl text-zinc-950">
              Schedule demo &amp; Sign up form
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Tell us about your team and goals, and we&apos;ll arrange a tailored
              walkthrough or set up your onboarding.
            </p>

            {topic && (
              <div className="mt-5 rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 text-sm text-teal-700">
                Selected topic:{" "}
                <span className="font-semibold text-zinc-950">{topic}</span>
              </div>
            )}

            {submitted && (
              <div
                role="status"
                className="mt-5 rounded-xl bg-teal-50 border border-teal-300 p-4 text-sm text-teal-900"
              >
                Thank you! Your request has been submitted. A SIEME specialist
                will reach out shortly.
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-xl bg-red-50 border border-red-300 p-4 text-sm text-red-900"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {/* Hidden honeypot field for bot protection */}
              <input
                type="text"
                name="honeypot"
                value={formData.honeypot}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              {/* Row 1: Full Name & Work Email */}
              <div className="grid sm:grid-cols-2 gap-5 items-start">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                  >
                    Full Name <span className="text-teal-600">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                  >
                    Work Email <span className="text-teal-600">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                  />
                </div>
              </div>

              {/* Row 2: Company & Phone */}
              <div className="grid sm:grid-cols-2 gap-5 items-start">
                <div>
                  <label
                    htmlFor="company"
                    className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                  >
                    Company / Organization
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Company or clinic name"
                    className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                  >
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Your phone number"
                    className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                  />
                </div>
              </div>

              {/* Row 3: Product / Interest & Team Size */}
              <div className="grid sm:grid-cols-2 gap-5 items-start">
                <div>
                  <label
                    htmlFor="productInterest"
                    className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                  >
                    Product / Interest
                  </label>
                  <select
                    id="productInterest"
                    name="productInterest"
                    value={formData.productInterest}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                  >
                    <option value="">Select a product / area (optional)</option>
                    {!productOptions.includes(formData.productInterest) &&
                      formData.productInterest && (
                        <option value={formData.productInterest}>
                          {formData.productInterest}
                        </option>
                      )}
                    {productOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="teamSize"
                    className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                  >
                    Team Size
                  </label>
                  <select
                    id="teamSize"
                    name="teamSize"
                    value={formData.teamSize}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                  >
                    <option value="">Select team size (optional)</option>
                    {teamSizeOptions.map((size) => (
                      <option key={size} value={size}>
                        {size} employees
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Message */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                >
                  How Can We Help? <span className="text-teal-600">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your workflow, goals, or questions..."
                  className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950 resize-y"
                />
              </div>

              {/* Row 5: Consent & Turnstile */}
              <div className="space-y-3">
                <label className="flex items-start gap-2.5 text-xs text-zinc-600 cursor-pointer">
                  <input
                    type="checkbox"
                    name="consentGiven"
                    required
                    checked={formData.consentGiven}
                    onChange={handleChange}
                    className="mt-0.5 rounded border-zinc-300 text-teal-600 focus:ring-teal-600"
                  />
                  <span>
                    I agree to receive a response from SIEME regarding this
                    request.
                  </span>
                </label>

                <TurnstileWidget onVerify={setTurnstileToken} />
              </div>

              <div className="pt-1">
                <RippleButton
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-950 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold transition cursor-pointer shadow-[0_10px_28px_-6px_rgba(13,148,136,0.65)]"
                >
                  {submitting ? "Sending..." : "Schedule Demo"}
                </RippleButton>
              </div>
            </form>
          </section>

          {/* Contact Information & Support */}
          <div className="lg:col-span-5 space-y-8">
            <section className="glass-card rounded-3xl p-8">
              <h2 className="text-2xl sm:text-3xl text-zinc-950">
                Contact information
              </h2>
              <div className="mt-6 space-y-5">
                {contactDetails.map((item) => (
                  <div
                    key={item.label}
                    className="pb-4 border-b border-zinc-200 last:border-none last:pb-0"
                  >
                    <p className="text-xs uppercase tracking-widest text-teal-600 font-semibold">
                      {item.label}
                    </p>
                    <p className="mt-1 text-zinc-800">{item.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card rounded-3xl p-8">
              <h2 className="text-2xl sm:text-3xl text-zinc-950">
                Support
              </h2>
              <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {supportChannels.map((channel) => (
                  <button
                    key={channel.title}
                    type="button"
                    onClick={() => selectSupportTopic(channel.title)}
                    className="text-left rounded-2xl bg-zinc-50 hover:bg-teal-50 border border-zinc-200 hover:border-teal-500 p-4 transition cursor-pointer"
                  >
                    <div className="font-semibold text-zinc-950">
                      {channel.title}
                    </div>
                    <div className="mt-1 text-xs text-zinc-600">
                      {channel.description}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
