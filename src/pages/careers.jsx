import { useState } from "react";
import { ArrowRight } from "lucide-react";
import SeoHead from "../components/SeoHead";
import TurnstileWidget from "../components/TurnstileWidget";
import JobSlider from "@/components/ui/job-slider";
import { FormDots } from "@/components/ui/contact-with-globe";
import { Button } from "@/components/ui/button";
import { siteConfig } from "../config/site";
import { getStoredUtmParams } from "../lib/utm";
import { submitToWeb3Forms } from "../lib/web3forms";

const qualities = [
  {
    num: "01",
    title: "Curiosity & ownership",
    description:
      "People who ask why, take initiative, and hold themselves accountable to outcomes.",
  },
  {
    num: "02",
    title: "Builder mindset",
    description:
      "Engineers, designers, and operators who ship resilient, precision-crafted systems.",
  },
  {
    num: "03",
    title: "User-first empathy",
    description:
      "Focused on making complex enterprise and consumer technology effortless for everyone.",
  },
  {
    num: "04",
    title: "Collaborative spirit",
    description:
      "Clear communicators who share context openly and elevate the teams around them.",
  },
];

const experienceOptions = ["Fresher", "0-1", "2", "3", "4", "5+"];

function formatFileSizeKb(bytes) {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function Careers() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");
  const [experience, setExperience] = useState("Fresher");
  const [message, setMessage] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSelectDiscipline = (roleTitle) => {
    setPosition(roleTitle);
    setSubmitted(false);
    setErrorMessage("");
    document
      .getElementById("upload-resume")
      ?.scrollIntoView?.({ behavior: "smooth" });
  };

  const handleResumeSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitted(false);
    setErrorMessage("");

    try {
      if (!resumeFile) {
        setErrorMessage("Please upload your resume (PDF, DOC, or DOCX).");
        setSubmitting(false);
        return;
      }

      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      const hasValidExt = /\.(pdf|doc|docx)$/i.test(resumeFile.name);
      if (!allowedTypes.includes(resumeFile.type) && !hasValidExt) {
        setErrorMessage("Upload PDF or Word documents only.");
        setSubmitting(false);
        return;
      }

      if (resumeFile.size > 5 * 1024 * 1024) {
        setErrorMessage("Resume must be smaller than 5 MB.");
        setSubmitting(false);
        return;
      }

      if (honeypot?.trim()) {
        setSubmitted(true);
        return;
      }

      const utm = getStoredUtmParams();
      const roleTopic = position || "Talent Network Application";

      await submitToWeb3Forms({
        subject: `SIEME Career Application: ${roleTopic}`,
        replyTo: email,
        attachment: resumeFile,
        fields: {
          inquiry_type: "career",
          name,
          email,
          phone,
          topic: `Career: ${roleTopic}`,
          role_interest: roleTopic,
          experience,
          resume_filename: resumeFile.name,
          resume_size: formatFileSizeKb(resumeFile.size),
          message:
            message || `Talent Network profile for ${position || "SIEME Careers"}`,
          source_route: "/careers",
          consent_given: true,
          turnstile_verified: turnstileToken ? "Yes" : undefined,
          utm_source: utm?.utm_source,
          utm_medium: utm?.utm_medium,
          utm_campaign: utm?.utm_campaign,
          utm_content: utm?.utm_content,
          utm_term: utm?.utm_term,
        },
      });

      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setPosition("");
      setExperience("Fresher");
      setMessage("");
      setResumeFile(null);
      const fileInput = document.getElementById("career-resume");
      if (fileInput) fileInput.value = "";
    } catch (err) {
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : `Application submission failed. Please try again or email ${siteConfig.contact.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-[#fafafa] border border-zinc-200 rounded-xl px-4 py-2.5 text-sm text-[#111111] placeholder:text-zinc-500 outline-none focus:bg-white focus:border-[#0a45ff] focus:ring-2 focus:ring-[#0a45ff]/12 transition-all duration-200";
  const labelClass =
    "block font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-zinc-600 mb-2";

  return (
    <>
      <SeoHead
        title="Careers"
        description="SIEME · Careers — Build what comes next. Explore SIEME disciplines and join our Talent Network for upcoming opportunities."
        keywords="SIEME careers, engineering jobs, product design roles, SIEME Talent Network"
        path="/careers"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Careers", path: "/careers" },
        ]}
      />
      <div className="bg-white text-zinc-950">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-12 md:py-16 space-y-14 md:space-y-16">
          {/* MNC Hero Header */}
          <section className="max-w-4xl space-y-5 animate-fade-in-up">
            <h1
              className="text-[clamp(2.25rem,5.2vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.032em] text-balance text-[#111111]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Build what{" "}
              <span className="text-[#0176d3]">comes next.</span>
            </h1>

            <p className="text-base sm:text-xl leading-relaxed text-zinc-600 max-w-2xl font-normal tracking-[-0.01em]">
              Join us in making intelligent software and precision hardware
              accessible to everyone. While we have no active openings right now,
              our Talent Network stays open year-round.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <a
                href="#upload-resume"
                className="inline-flex items-center gap-2 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-all duration-200 group"
              >
                <span>Join Talent Network</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-[#fafafa] px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]"
                  aria-hidden="true"
                />
                0 Current Openings · Future Cohorts
              </span>
            </div>
          </section>

          {/* JobSlider Section (Exact Layout with SIEME Palette & 0-Openings MNC Polish) */}
          <JobSlider
            selectedRole={position}
            onSelectRole={handleSelectDiscipline}
          />

          {/* MNC Culture & Engineering Standards */}
          <section className="space-y-8 pt-2">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 pb-6">
              <div className="space-y-2">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
                  01 // ENGINEERING &amp; DESIGN STANDARDS
                </div>
                <h2
                  className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#111111] tracking-[-0.03em]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  What defines <span className="text-[#0176d3]">SIEME talent.</span>
                </h2>
              </div>
              <p className="text-sm text-zinc-600 max-w-md">
                Across LVORA, SPACE, BEE, and SIEME Intelligence, we hire for
                long-term craft, clarity, and systems thinking.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {qualities.map((quality) => (
                <article
                  key={quality.title}
                  className="rounded-2xl border border-zinc-200 bg-white p-6 flex flex-col justify-between gap-4 hover:border-[#0a45ff]/40 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(10,69,255,0.16)] transition-all duration-300"
                >
                  <div className="font-mono text-xs font-semibold text-[#0176d3]">
                    {quality.num}
                  </div>
                  <div className="space-y-2">
                    <h3
                      className="text-lg font-semibold text-[#111111] tracking-[-0.02em]"
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      {quality.title}
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {quality.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Talent Network / Resume Submission Form */}
          <section
            id="upload-resume"
            className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10 shadow-[0_18px_40px_-24px_rgba(10,69,255,0.12)] scroll-mt-24 max-w-4xl space-y-6"
          >
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
                02 // SIEME TALENT NETWORK
              </div>
              <h2
                className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-[-0.025em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Submit your profile
              </h2>
              <p className="text-sm text-zinc-600">
                There are currently no open roles, but you can submit your details
                and resume (PDF or DOCX) for priority consideration when new
                positions open.
              </p>
            </div>

            <FormDots />

            {submitted && (
              <div
                role="status"
                className="rounded-xl bg-[#0a45ff]/[0.06] border border-[#0a45ff]/30 p-5 text-sm text-[#032d60] space-y-2"
              >
                <h3
                  className="text-base sm:text-lg font-semibold text-[#111111]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Application Submitted Successfully!
                </h3>
                <p>Thank you for your interest in joining our team.</p>
                <p>
                  Your profile has been added to our Talent Network. Our
                  recruitment team will reach out when an upcoming role aligns
                  with your background.
                </p>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-300 p-4 text-sm text-red-900"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleResumeSubmit} className="space-y-5">
              <input
                type="text"
                name="honeypot"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              {/* Row 1: Full Name & Email Address */}
              <div className="grid sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label htmlFor="career-name" className={labelClass}>
                    Full Name <span className="text-[#0a45ff]">*</span>
                  </label>
                  <input
                    id="career-name"
                    name="user_name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="career-email" className={labelClass}>
                    Email Address <span className="text-[#0a45ff]">*</span>
                  </label>
                  <input
                    id="career-email"
                    name="user_email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Row 2: Phone Number & Discipline / Role of Interest */}
              <div className="grid sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label htmlFor="career-phone" className={labelClass}>
                    Phone Number <span className="text-[#0a45ff]">*</span>
                  </label>
                  <input
                    id="career-phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Your phone number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="career-position" className={labelClass}>
                    Discipline of Interest{" "}
                    <span className="text-[#0a45ff]">*</span>
                  </label>
                  <input
                    id="career-position"
                    name="position"
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Select above or enter discipline"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Row 3: Experience Dropdown & Resume Upload */}
              <div className="grid sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label htmlFor="career-experience" className={labelClass}>
                    Experience <span className="text-[#0a45ff]">*</span>
                  </label>
                  <select
                    id="career-experience"
                    name="experience"
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className={inputClass}
                  >
                    {experienceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt === "Fresher" ? "Fresher" : `${opt} years`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="career-resume" className={labelClass}>
                    Resume Upload (PDF/DOCX, max 5 MB){" "}
                    <span className="text-[#0a45ff]">*</span>
                  </label>
                  <input
                    id="career-resume"
                    name="resume"
                    type="file"
                    required
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="w-full rounded-xl bg-[#fafafa] border border-zinc-200 focus:bg-white focus:border-[#0a45ff] px-4 py-2 text-sm text-[#111111] file:mr-4 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#0a45ff]/[0.08] file:text-[#0176d3] hover:file:bg-[#0a45ff]/15 cursor-pointer transition-all duration-200"
                  />
                </div>
              </div>

              {/* Row 4: Cover Message */}
              <div>
                <label htmlFor="career-message" className={labelClass}>
                  Cover Note
                </label>
                <textarea
                  id="career-message"
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a brief overview of your background, portfolio, or projects..."
                  className={`${inputClass} py-3 resize-y`}
                />
              </div>

              <TurnstileWidget onVerify={setTurnstileToken} />

              <div className="pt-1">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto h-11 px-7 rounded-full font-semibold text-sm bg-[#0a45ff] hover:bg-[#0035db] disabled:opacity-60 text-white shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-all duration-200 group cursor-pointer gap-2"
                >
                  <span>
                    {submitting ? "Submitting..." : "Submit to Talent Network"}
                  </span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
