import { useState } from "react";
import BorderGlow from "../components/BorderGlow";
import SeoHead from "../components/SeoHead";
import TurnstileWidget from "../components/TurnstileWidget";
import { RippleButton } from "../components/ui/ripple-button";
import { siteConfig } from "../config/site";
import { getStoredUtmParams } from "../lib/utm";

const opportunities = [
  { title: "Senior Frontend Engineer", team: "Web & Design Systems" },
  { title: "Product Designer", team: "SIEME Ecosystem" },
  { title: "Platform & SI Engineer", team: "SIEME Intelligence" },
];

const qualities = [
  {
    title: "Curiosity & ownership",
    description:
      "People who ask why, take initiative, and care deeply about their craft.",
  },
  {
    title: "Builder mindset",
    description:
      "Engineers, designers, and operators who ship clean, reliable solutions.",
  },
  {
    title: "User-First empathy",
    description:
      "Focused on making complex technology effortless and accessible for everyone.",
  },
  {
    title: "Collaborative spirit",
    description:
      "Clear communicators who share context and elevate the teams around them.",
  },
];

const experienceOptions = ["Fresher", "0-1", "2", "3", "4", "5+"];

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });
}

export default function Careers() {
  const [showOpportunities, setShowOpportunities] = useState(true);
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

  const handleApplyRole = (roleTitle) => {
    setPosition(roleTitle);
    setSubmitted(false);
    setErrorMessage("");
    document
      .getElementById("upload-resume")
      ?.scrollIntoView({ behavior: "smooth" });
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

      const contentBase64 = await fileToBase64(resumeFile);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "career",
          name,
          email,
          phone,
          topic: `Career: ${position || "General Application"}`,
          productInterest: position || "General Application",
          experience,
          message: message || `Application for ${position || "SIEME Careers"}`,
          sourceRoute: "/careers",
          consentGiven: true,
          turnstileToken,
          honeypot,
          utm: getStoredUtmParams(),
          attachment: {
            filename: resumeFile.name,
            contentType: resumeFile.type || "application/pdf",
            contentBase64,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(
          data.error ||
          `Application submission failed. Please try again or email ${siteConfig.contact.email}.`
        );
        return;
      }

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
    } catch {
      setErrorMessage(
        `Application submission failed. Please try again or email ${siteConfig.contact.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Careers"
        description="SIEME · Careers — Build what comes next. Join us in making intelligent technology more accessible to everyone."
        path="/careers"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Careers", path: "/careers" },
        ]}
      />
      <div className="px-6 sm:px-8 lg:px-12 py-10 lg:py-12 space-y-12 max-w-7xl mx-auto">
        <section className="animate-fade-in-up max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-600 font-semibold">
            SIEME · Careers
          </p>
          <h1 className="mt-2 text-4xl sm:text-5xl lg:text-6xl leading-[1.06] text-zinc-950 animate-text-reveal">
            Build what comes next.
          </h1>
          <p className="mt-3 text-base sm:text-lg text-zinc-700 leading-relaxed animate-text-reveal-delay">
            Join us in making intelligent technology more accessible to everyone.
          </p>
          <div className="mt-6">
            <RippleButton
              href="#upload-resume"
              className="inline-block px-6 py-3 rounded-xl bg-blue-950 hover:bg-teal-600 text-white text-sm font-semibold transition shadow-[0_8px_24px_-6px_rgba(13,148,136,0.65)]"
            >
              Explore
            </RippleButton>
          </div>
        </section>

        <BorderGlow borderRadius={20} edgeSensitivity={30} glowRadius={40}>
          <section className="p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl text-zinc-950">
                What we are looking for
              </h2>
              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                {qualities.map((quality) => (
                  <div
                    key={quality.title}
                    className="rounded-xl bg-zinc-50 border border-zinc-200 p-4"
                  >
                    <h3 className="text-base sm:text-lg text-zinc-950">
                      {quality.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {quality.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowOpportunities((prev) => !prev)}
                className="px-6 py-3 rounded-xl bg-blue-950 hover:bg-teal-600 text-white text-sm font-semibold transition cursor-pointer shadow-[0_8px_24px_-6px_rgba(13,148,136,0.65)]"
              >
                {showOpportunities ? "Current Openings" : "View Current Openings"}
              </button>
            </div>

            {showOpportunities && (
              <div className="pt-6 border-t border-zinc-200 grid md:grid-cols-3 gap-4">
                {opportunities.map((role) => (
                  <div
                    key={role.title}
                    className="rounded-2xl bg-zinc-50 border border-zinc-200 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs uppercase tracking-widest text-teal-600 font-semibold">
                        {role.team}
                      </p>
                      <h3 className="mt-2 text-xl text-zinc-950">
                        {role.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyRole(role.title)}
                      className="mt-4 self-start text-sm font-medium text-teal-600 hover:text-teal-700 cursor-pointer"
                    >
                      Apply →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </BorderGlow>

        {/* Application Form */}
        <section
          id="upload-resume"
          className="glass-card rounded-2xl p-6 sm:p-8 scroll-mt-20 max-w-4xl"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-teal-600 font-semibold">
            SIEME · Careers
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl text-zinc-950">
            Application form
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Submit your details and upload your resume (PDF or DOCX).
          </p>

          {submitted && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-teal-50 border border-teal-300 p-5 text-sm text-teal-900 space-y-2"
            >
              <h3 className="font-sans text-base sm:text-lg font-semibold text-teal-950">
                Application Submitted Successfully!
              </h3>
              <p>Thank you for your interest in joining our team.</p>
              <p>
                Your application has been received. Our recruitment team will
                review your profile and contact you if your qualifications match
                the position requirements.
              </p>
              <p>
                Thank you for considering us as your next career destination.
              </p>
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

          <form onSubmit={handleResumeSubmit} className="mt-6 space-y-5">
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
            <div className="grid sm:grid-cols-2 gap-5 items-start">
              <div>
                <label
                  htmlFor="career-name"
                  className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                >
                  Full Name <span className="text-teal-600">*</span>
                </label>
                <input
                  id="career-name"
                  name="user_name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                />
              </div>

              <div>
                <label
                  htmlFor="career-email"
                  className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                >
                  Email Address <span className="text-teal-600">*</span>
                </label>
                <input
                  id="career-email"
                  name="user_email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                />
              </div>
            </div>

            {/* Row 2: Phone Number & Position Applying For */}
            <div className="grid sm:grid-cols-2 gap-5 items-start">
              <div>
                <label
                  htmlFor="career-phone"
                  className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                >
                  Phone Number <span className="text-teal-600">*</span>
                </label>
                <input
                  id="career-phone"
                  name="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                />
              </div>

              <div>
                <label
                  htmlFor="career-position"
                  className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                >
                  Position Applying For <span className="text-teal-600">*</span>
                </label>
                <input
                  id="career-position"
                  name="position"
                  type="text"
                  required
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="Position Applying For"
                  className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                />
              </div>
            </div>

            {/* Row 3: Experience Dropdown & Resume Upload */}
            <div className="grid sm:grid-cols-2 gap-5 items-start">
              <div>
                <label
                  htmlFor="career-experience"
                  className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                >
                  Experience <span className="text-teal-600">*</span>
                </label>
                <select
                  id="career-experience"
                  name="experience"
                  required
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950"
                >
                  {experienceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === "Fresher" ? "Fresher" : `${opt} years`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="career-resume"
                  className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                >
                  Resume Upload (PDF/DOCX, max 5 MB){" "}
                  <span className="text-teal-600">*</span>
                </label>
                <input
                  id="career-resume"
                  name="resume"
                  type="file"
                  required
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-2.5 text-sm text-zinc-950 file:mr-4 file:py-1.5 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
                />
              </div>
            </div>

            {/* Row 4: Cover Message */}
            <div>
              <label
                htmlFor="career-message"
                className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
              >
                Cover Message
              </label>
              <textarea
                id="career-message"
                name="message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your experience and why you'd like to join SIEME..."
                className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-sm text-zinc-950 resize-y"
              />
            </div>

            <TurnstileWidget onVerify={setTurnstileToken} />

            <RippleButton
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-blue-950 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer shadow-[0_10px_28px_-6px_rgba(13,148,136,0.65)]"
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </RippleButton>
          </form>
        </section>
      </div>
    </>
  );
}
