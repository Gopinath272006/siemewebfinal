import { Link } from "react-router-dom";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import SeoHead from "../components/SeoHead";
import { siteConfig } from "../config/site";

const LEGAL_NAV = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms & Conditions", to: "/terms" },
  { label: "Cookies", to: "/cookies" },
  { label: "Security", to: "/security" },
  { label: "Refund Policy", to: "/refund-policy" },
  { label: "Shipping Policy", to: "/shipping-policy" },
];

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function LegalLayout({ eyebrow, title, subtitle, lastUpdated, path, sections }) {
  return (
    <>
      <SeoHead
        title={title}
        description={subtitle}
        path={path}
        noIndex={!siteConfig.features.legalApproved}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: title, path },
        ]}
      />
      <div className="bg-white text-zinc-950">
        <div className="px-6 sm:px-8 lg:px-12 py-12 lg:py-16 max-w-5xl mx-auto">
          {/* Document Header */}
          <header className="animate-fade-in-up border-b border-zinc-200 pb-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-600">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-950" aria-hidden="true" />
                <span>{eyebrow}</span>
              </div>

              {lastUpdated && (
                <span className="font-mono text-xs text-zinc-500">
                  Last updated: {lastUpdated}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] tracking-[-0.04em] text-zinc-950">
              {title}
            </h1>

            <p className="mt-3 text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
              {subtitle}
            </p>

            {/* Unboxed Document Switcher */}
            <nav
              aria-label="Legal documents"
              className="mt-7 flex flex-wrap gap-6 border-t border-zinc-100 pt-4"
            >
              {LEGAL_NAV.map((item) => {
                const active = item.to === path;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 pb-1 text-xs font-medium transition-colors border-b-2 ${
                      active
                        ? "border-zinc-950 text-zinc-950"
                        : "border-transparent text-zinc-500 hover:text-zinc-950"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </header>

          {/* Content Grid: Unboxed Index + Flowing Document Prose */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <aside className="hidden lg:block lg:col-span-4 sticky top-24 space-y-8 border-l border-zinc-200 pl-5">
              <div className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  On this page
                </p>
                <ol className="space-y-2">
                  {sections.map((sec) => {
                    const anchor = slugifyHeading(sec.heading);
                    return (
                      <li key={sec.heading}>
                        <a
                          href={`#${anchor}`}
                          className="block text-xs text-zinc-600 hover:text-zinc-950 transition-colors leading-snug"
                        >
                          {sec.heading}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="space-y-2 pt-4 border-t border-zinc-200">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  Legal Inquiries
                </p>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Questions, data export requests, or legal notices may be sent directly to our compliance team.
                </p>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 hover:underline pt-1"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{siteConfig.contact.email}</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </aside>

            <article className="lg:col-span-8 space-y-9">
              {sections.map((sec) => {
                const anchor = slugifyHeading(sec.heading);
                return (
                  <section
                    key={sec.heading}
                    id={anchor}
                    className="space-y-2.5 scroll-mt-24"
                  >
                    <h2 className="text-xl sm:text-2xl text-zinc-950 tracking-[-0.025em]">
                      {sec.heading}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-zinc-600 leading-[1.75]">
                      {sec.body}
                    </p>
                  </section>
                );
              })}
            </article>
          </div>
        </div>
      </div>
    </>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalLayout
      eyebrow="SIEME.in"
      title="Privacy Policy"
      subtitle="Privacy Policy governing the use of SIEME TECHNOLOGY websites, software and services."
      lastUpdated="October 2026"
      path="/privacy"
      sections={[
        {
          heading: "1. Introduction & acceptance",
          body: 'This Privacy Policy governs the use of SIEME TECHNOLOGY websites, software and services (the "Services", "Products"), operated by SIEME ("SIEME", "SIEME TECHNOLOGY", "we", "our"). By accessing or using the Services, you unconditionally accept this Policy in full. If you do not agree, you must discontinue use immediately.',
        },
        {
          heading: "2. Information we collect",
          body: "We collect: (a) account information you provide (name, phone, email, clinic details); and (b) usage, device and log data. We use cookies and similar technologies for essential functions, analytics and service improvement.",
        },
        {
          heading: "3. How we use information",
          body: "We use information to provide, maintain, secure, improve and market the Services, to provide support, to send service and promotional communications, and to comply with law. SIEME TECHNOLOGY reserves the right to use aggregated and anonymised data for any lawful business purpose, including analytics, benchmarking and product development.",
        },
        {
          heading: "4. Data storage, security & backups",
          body: "Cloud-hosted data is encrypted and backed up as per our standard schedules. Cloud storage is allocated subject to fair usage limits per account to support standard records and documentation. It remains the customer's responsibility to maintain regular manual backups of their data, and this responsibility applies absolutely where the software is deployed on the customer's own local systems or servers. SIEME does not manage, monitor or back up data residing on customer-controlled local infrastructure.",
        },
        {
          heading: "5. No liability for attacks or data loss",
          body: "While we implement industry-standard safeguards, no system is immune from risk. TO THE MAXIMUM EXTENT PERMITTED BY LAW, SIEME SHALL NOT BE LIABLE FOR ANY DATA LOSS, CORRUPTION, BREACH, LEAK OR DAMAGE ARISING FROM CYBERATTACKS, HACKING, MALWARE, RANSOMWARE, VIRUSES, UNAUTHORIZED ACCESS, HARDWARE FAILURE, POWER FAILURE, INTERNET OUTAGE, FORCE MAJEURE, OR ANY EVENT OCCURRING ON THE CUSTOMER'S LOCAL SYSTEMS, DEVICES, NETWORKS OR SERVERS. Customers deploying locally bear full responsibility for their own security, antivirus protection, access control and backups.",
        },
        {
          heading: "6. Data sharing",
          body: "We do not sell personal data. We may share data with service providers necessary to operate the platform (hosting, messaging, payments) under appropriate safeguards, with affiliates and successors in the event of a business transfer, and whenever required by law, regulation, legal process or governmental request.",
        },
        {
          heading: "7. Our rights",
          body: "SIEME reserves the right, at its sole discretion and at any time, to modify this Policy, to modify, suspend or discontinue any aspect of the Services, and to update its data-handling practices. Continued use of the Services after changes constitutes acceptance of the revised Policy.",
        },
        {
          heading: "8. Your requests",
          body: "You may request access, correction or export of your account data by writing to info@sieme.in. We will respond as required by applicable law. Certain data may be retained as required for legal, accounting or security purposes.",
        },
        {
          heading: "9. Contact",
          body: (
            <>
              Questions about this Policy:{" "}
              <a
                href="mailto:info@sieme.in"
                className="text-zinc-950 font-semibold underline underline-offset-4 hover:text-zinc-600"
              >
                info@sieme.in
              </a>
              .
            </>
          ),
        },
      ]}
    />
  );
}

export function TermsOfService() {
  return (
    <LegalLayout
      eyebrow="SIEME.in • T&C"
      title="Terms & Conditions"
      subtitle="Terms governing your access to and use of SIEME websites, Products and Services."
      lastUpdated="October 2026"
      path="/terms"
      sections={[
        {
          heading: "1. Acceptance of terms",
          body: 'By registering for, accessing or using SIEME websites, Products or services (the "Services"), you agree to be bound by these Terms & Conditions in their entirety, without modification. If you use the Services on behalf of any other entities, you represent that you have authority to bind that entity. If you do not agree to these Terms, do not use the Services.',
        },
        {
          heading: "2. The service & SIEME’s rights",
          body: 'SIEME, developed and operated by SIEME TECHNOLOGY, provides products and software for managing daily lifestyles. SIEME TECHNOLOGY reserves all rights, at its sole discretion and without prior notice or liability, to: (a) modify, update, add, remove or discontinue any feature, module or part of the Services; (b) revise pricing, plans and offerings; (c) suspend or terminate accounts that violate these Terms or applicable law; (d) impose or update fair usage and storage limits; and (e) update these Terms at any time, with continued use constituting acceptance. Features described as "coming soon" or "upcoming" are roadmap items only; no representation is made as to their availability or launch dates.',
        },
        {
          heading: "3. Professional responsibility",
          body: "The Services support — and do not replace — professional technical judgment. All technical decisions remain the sole responsibility of the user. SIEME is a hardware and software provider and is not a party to, or responsible for, any individual-technician relationship.",
        },
        {
          heading: "4. Accounts, fees & strict no-refund policy",
          body: "Products fees are non refundable unless if there are any manufacturing defects found then it shall be replaced with the new item. Software Subscription fees are payable in advance as per your selected plan duration (including 1-Year, 2-Year, 3-Year, or custom terms). All subscription fees, renewals, licenses, and payments made to SIEME TECHNOLOGY / SIEME LVORA are final and non-refundable across all plans. Due to the digital nature of cloud services, immediate software activation, and server resource provisioning, no refunds, credits, adjustments, or chargebacks shall be issued under any circumstances, including but not limited to partial usage, non-usage, dissatisfaction, early cancellation, or account termination. Applicable taxes (GST) are extra.",
        },
        {
          heading: "5. Data, backups & customer obligations",
          body: "Your data belongs to you, and you may export it while your account is active. Each software subscription plan includes generous cloud storage, subject to reasonable fair usage storage limits per account. Storing non-standard high-volume media, raw uncompressed imaging archives, or data exceeding reasonable requirements may be subject to fair usage review or dedicated storage terms. While automated daily backups are provided for disaster recovery, users remain responsible for maintaining periodic manual exports of their data for their own clinical and statutory compliance.",
        },
        {
          heading: "6. Disclaimer — attacks, data loss & availability",
          body: 'THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE", WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. SIEME SHALL NOT BE RESPONSIBLE OR LIABLE FOR: (a) ANY CYBERATTACK, HACKING, MALWARE, RANSOMWARE, VIRUS, PHISHING OR UNAUTHORIZED ACCESS; (b) ANY LOSS, CORRUPTION, LEAK OR DESTRUCTION OF DATA, INCLUDING PATIENT RECORDS, HOWEVER CAUSED — AND IN PARTICULAR ANY SUCH EVENT OCCURRING ON OR THROUGH THE CUSTOMER\'S LOCAL SYSTEMS, DEVICES, NETWORKS OR SERVERS; (c) SERVICE INTERRUPTIONS DUE TO INTERNET OUTAGE, POWER FAILURE, THIRD-PARTY SERVICES, MAINTENANCE OR FORCE MAJEURE; OR (d) ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR LOSS OF PROFITS, REVENUE, GOODWILL OR DATA. YOUR SOLE REMEDY FOR DISSATISFACTION IS TO DISCONTINUE USE OF THE SERVICES.',
        },
        {
          heading: "7. Limitation of liability",
          body: "In no event shall SIEME / SIEME TECHNOLOGY’s total aggregate liability arising out of or relating to the Services exceed the subscription fees actually paid by you to SIEME LVORA / SIEME TECHNOLOGY in the three (3) months immediately preceding the event giving rise to the claim.",
        },
        {
          heading: "8. Intellectual property",
          body: "All software, source code, algorithms, user interfaces, branding, content, trademarks, patents and proprietary technology comprising the Services are and remain the exclusive intellectual property of SIEME TECHNOLOGY (operating SIEME LVORA). All rights, title and interest worldwide are strictly reserved by SIEME TECHNOLOGY. Your subscription grants only a limited, non-exclusive, non-transferable, revocable license to access and use the cloud software for your clinic's internal operational management during your active paid subscription. No user, clinic, or third party shall have any right to copy, modify, decompile, reverse-engineer, extract source code, resell, lease, sublicense, distribute, or create derivative works from the software or any of its components.",
        },
        {
          heading: "9. Custom development, agreements & universal rollout",
          body: "SIEME serves multiple clients on a single shared platform. ANY FEATURE, MODULE, ENHANCEMENT, CUSTOMIZATION, INTEGRATION, WORKFLOW OR IMPROVEMENT DEVELOPED BY SIEME — INCLUDING WORK DEVELOPED UNDER, OR PAID FOR THROUGH, ANY AGREEMENT, BOND, CONTRACT OR ARRANGEMENT WITH ANY SPECIFIC COMPANY OR CUSTOMER — is and remains the sole and exclusive intellectual property of SIEME TECHNOLOGY. SIEME TECHNOLOGY has the unrestricted, irrevocable and perpetual right, at its sole discretion, to deploy and make any such development, change or feature live universally across the platform for all clinics, without notice, attribution, compensation or royalty to any party. No agreement or bond with any individual customer shall limit, delay or restrict SIEME’s right to update, improve or deploy the platform for all customers. Exclusivity of any kind exists only if expressly granted in a written agreement signed by SIEME’s authorized signatory.",
        },
        {
          heading: "10. Indemnity",
          body: "You agree to indemnify and hold SIEME harmless from any claims, losses, liabilities and expenses (including legal fees) arising from your use of the Services, your violation of these Terms, your violation of any law, or any claim by your patients or staff.",
        },
        {
          heading: "11. Termination",
          body: "SIEME may suspend or terminate your access immediately for breach of these Terms, unlawful use, or non-payment. Upon termination, your license ends; no refunds are due for any unused period.",
        },
        {
          heading: "12. Contact",
          body: (
            <>
              Legal notices:{" "}
              <a
                href="mailto:info@sieme.in"
                className="text-zinc-950 font-semibold underline underline-offset-4 hover:text-zinc-600"
              >
                info@sieme.in
              </a>
              .
            </>
          ),
        },
      ]}
    />
  );
}

export function CookiePolicy() {
  return (
    <LegalLayout
      eyebrow="Legal • Cookie Notice"
      title="Cookie Policy"
      subtitle="How cookies and local storage are used on the SIEME website."
      path="/cookies"
      sections={[
        {
          heading: "1. Essential Cookies",
          body: "We use strictly necessary httpOnly session cookies when you sign in to keep your session secure, and local storage to remember your cookie consent preference.",
        },
        {
          heading: "2. Analytics Cookies (Consent-Gated)",
          body: "Analytics scripts are not loaded unless you click 'Accept Analytics' in the cookie banner. You can change your preference at any time using the Cookie Preferences or Your privacy choices links in the footer.",
        },
        {
          heading: "3. Bot Protection",
          body: "Cloudflare Turnstile may set technical cookies or perform browser checks solely to distinguish human visitors from automated abuse.",
        },
      ]}
    />
  );
}

export function SecurityPage() {
  return (
    <LegalLayout
      eyebrow="Trust & Security"
      title="Security"
      subtitle="Practical security controls implemented on the SIEME website."
      path="/security"
      sections={[
        {
          heading: "1. Transport & Browser Security",
          body: "All traffic is served over HTTPS with Strict-Transport-Security (HSTS), Content-Security-Policy (CSP), X-Content-Type-Options, and frame protections.",
        },
        {
          heading: "2. Authentication & Password Protection",
          body: "Passwords are hashed using scrypt with per-user random salts and never stored or emailed in plaintext. Sessions use httpOnly, SameSite cookies, and accounts lock temporarily after repeated failed login attempts.",
        },
        {
          heading: "3. Input Validation & Abuse Prevention",
          body: "All form and API payloads are validated server-side, rate-limited by IP, and protected against automated spam and cross-origin requests.",
        },
        {
          heading: "4. Reporting a Security Issue",
          body: `If you discover a vulnerability, please report it responsibly to ${siteConfig.contact.email}.`,
        },
      ]}
    />
  );
}

export function RefundPolicy() {
  return (
    <LegalLayout
      eyebrow="Commerce & Subscription Terms"
      title="Refund & Returns Policy"
      subtitle="Strict no-refund policy for software subscriptions and hardware replacement terms."
      lastUpdated="October 2026"
      path="/refund-policy"
      sections={[
        {
          heading: "Software Subscriptions & Digital Services",
          body: "Software Subscription fees are payable in advance as per your selected plan duration (including 1-Year, 2-Year, 3-Year, or custom terms). All subscription fees, renewals, licenses, and payments made to SIEME TECHNOLOGY / SIEME LVORA are final and non-refundable across all plans. Due to the digital nature of cloud services, immediate software activation, and server resource provisioning, no refunds, credits, adjustments, or chargebacks shall be issued under any circumstances, including partial usage, non-usage, dissatisfaction, early cancellation, or account termination. Applicable taxes (GST) are extra.",
        },
        {
          heading: "Hardware Products",
          body: "Product fees are non-refundable unless verified manufacturing defects are found, in which case the item shall be replaced with a new unit.",
        },
        {
          heading: "Questions",
          body: (
            <>
              For billing or product inquiries, contact{" "}
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="text-zinc-950 font-semibold underline underline-offset-4 hover:text-zinc-600"
              >
                {siteConfig.contact.email}
              </a>{" "}
              or visit our{" "}
              <Link
                to="/contact"
                className="text-zinc-950 font-semibold underline underline-offset-4 hover:text-zinc-600"
              >
                Contact page
              </Link>
              .
            </>
          ),
        },
      ]}
    />
  );
}

export function ShippingPolicy() {
  return (
    <LegalLayout
      eyebrow="Commerce Policy"
      title="Shipping Policy"
      subtitle="Applies when the SIEME Shop opens for direct hardware orders."
      path="/shipping-policy"
      sections={[
        {
          heading: "Applies When the Shop Opens",
          body: "The SIEME Retail Shop is currently in waitlist/preview mode. Supported shipping regions, carrier timelines, and tracking details will be published here before checkout launches.",
        },
      ]}
    />
  );
}
