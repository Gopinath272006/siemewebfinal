import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import SeoHead from "../components/SeoHead";
import TurnstileWidget from "../components/TurnstileWidget";
import ContactWithGlobe from "@/components/ui/contact-with-globe";
import { siteConfig } from "../config/site";
import { trackEvent } from "../lib/analytics";
import { getStoredUtmParams } from "../lib/utm";
import { submitToWeb3Forms } from "../lib/web3forms";

export default function Contact() {
  const [searchParams] = useSearchParams();
  const topic = searchParams.get("topic") || "";
  const prefillEmail = searchParams.get("email") || "";

  const [prevParams, setPrevParams] = useState({ topic, prefillEmail });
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

  if (prevParams.topic !== topic || prevParams.prefillEmail !== prefillEmail) {
    setPrevParams({ topic, prefillEmail });
    setFormData((prev) => ({
      ...prev,
      email: prefillEmail || prev.email,
      productInterest: topic || prev.productInterest,
      message: topic ? `Inquiry regarding: ${topic}\n` : prev.message,
    }));
    setSubmitted(false);
    setErrorMessage("");
  }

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
      ?.scrollIntoView?.({ behavior: "smooth" });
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

    if (formData.honeypot?.trim()) {
      setSubmitted(true);
      setSubmitting(false);
      return;
    }

    try {
      const resolvedTopic = topic || formData.productInterest || "General Enquiry";
      const typeLabel = isWaitlist
        ? "Waitlist"
        : isCareer
          ? "Career"
          : topic
            ? "Demo"
            : "Contact";

      await submitToWeb3Forms({
        subject: `SIEME ${typeLabel}: ${resolvedTopic}`,
        replyTo: formData.email,
        fields: {
          inquiry_type: type,
          name: formData.name,
          email: formData.email,
          company: formData.company,
          phone: formData.phone,
          topic: resolvedTopic,
          product_interest: formData.productInterest,
          team_size: formData.teamSize,
          message: formData.message,
          source_route: "/contact",
          consent_given: formData.consentGiven,
          turnstile_verified: turnstileToken ? "Yes" : undefined,
          utm_source: utm?.utm_source,
          utm_medium: utm?.utm_medium,
          utm_campaign: utm?.utm_campaign,
          utm_content: utm?.utm_content,
          utm_term: utm?.utm_term,
        },
      });

      trackEvent(isWaitlist ? "waitlist_join" : "contact_submit", {
        topic: resolvedTopic,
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
    } catch (err) {
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : `Network error while sending your request. Please try again or email ${siteConfig.contact.email}.`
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
        keywords="Contact SIEME, schedule demo, enterprise briefing, product support, waitlist"
        path="/contact"
        pageType="ContactPage"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />
      <ContactWithGlobe
        id="contact-section"
        formSectionId="schedule-demo"
        title="Let’s"
        titleAccent="talk."
        description="Reach out for support, sales, partnerships, sign up, or a tailored walkthrough."
        formTitle="Schedule demo & Sign up"
        formDescription="Tell us about your team and goals, and we'll arrange a tailored walkthrough or set up your onboarding."
        submitLabel="Schedule Demo"
        submittingLabel="Sending..."
        values={formData}
        topic={topic}
        submitting={submitting}
        submitted={submitted}
        errorMessage={errorMessage}
        onFieldChange={handleChange}
        onSelectTopic={selectSupportTopic}
        onSubmit={handleSubmit}
        turnstileSlot={<TurnstileWidget onVerify={setTurnstileToken} />}
      />
    </>
  );
}
