import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Mail } from "lucide-react";
import SiemeLogo from "./SiemeLogo";
import { siteConfig } from "../config/site";
import { ThemeToggle } from "./ui/footer";
import { SocialIcon } from "./ui/social-icon";

const footerCategories = [
  {
    id: "sieme",
    sections: [
      {
        id: "products",
        name: "Business Solutions",
        items: [
          { label: "LVORA", href: siteConfig.products.lvora.exploreUrl },
          { label: "SPACE", href: siteConfig.products.space.exploreUrl },
          { label: "BEE", to: "/business-solutions#bee" },
          { label: "SIEME Intelligence", to: "/intelligence" },
        ],
      },
      {
        id: "company",
        name: "Company",
        items: [
          { label: "About Us", to: "/about" },
          { label: "Careers", to: "/careers" },
          { label: "Contact Us", to: "/contact" },
        ],
      },
      {
        id: "solutions",
        name: "Solutions",
        items: [
          { label: "Services & SaaS", to: "/business-solutions" },
          { label: "Smart Hardware", to: "/intelligence" },
          { label: "Sign Up", to: siteConfig.features.authEnabled ? "/auth" : "/contact?topic=Sign%20Up#schedule-demo" },
          { label: "Schedule Demo", to: "/contact#schedule-demo" },
          { label: "Support / Help", to: "/contact?topic=Support" },
        ],
      },
      {
        id: "legal",
        name: "Legal",
        items: [
          { label: "Privacy Policy", to: "/privacy" },
          { label: "Terms & Conditions", to: "/terms" },
          { label: "Security", to: "/security" },
          { label: "Cookies", to: "/cookies" },
          { label: "Refund Policy", to: "/refund-policy" },
          { label: "Shipping Policy", to: "/shipping-policy" },
        ],
      },
    ],
  },
];

const socialChannels = [
  {
    name: "WhatsApp Channels",
    href: siteConfig.social.whatsapp,
    platform: "whatsapp",
  },
  {
    name: "Twitter",
    href: siteConfig.social.twitter,
    platform: "twitter",
  },
  {
    name: "Instagram",
    href: siteConfig.social.instagram,
    platform: "instagram",
  },
  {
    name: "Facebook",
    href: siteConfig.social.facebook,
    platform: "facebook",
  },
  {
    name: "LinkedIn",
    href: siteConfig.social.linkedin,
    platform: "linkedin",
  },
  {
    name: "YouTube",
    href: siteConfig.social.youtube,
    platform: "youtube",
  },
];

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const [footerTheme, setFooterTheme] = useState("light");
  const isDark = footerTheme === "dark";

  const surfaceClass = isDark
    ? "bg-[#111113] text-zinc-100 border-zinc-800"
    : "bg-[#fdfdfd] text-neutral-900 border-zinc-300/90";

  const dividerClass = isDark ? "border-zinc-800" : "border-zinc-300";
  const mutedTextClass = isDark ? "text-zinc-400" : "text-zinc-600";
  const headingClass = isDark ? "text-white" : "text-[#141414]";
  const linkClass = isDark
    ? "text-sm md:text-[13px] text-zinc-400 hover:text-white transition-colors"
    : "text-sm md:text-[13px] text-zinc-600 hover:text-[#141414] transition-colors";

  const iconTileClass = isDark
    ? "hover:-translate-y-1 border border-dotted border-zinc-700 hover:border-zinc-400 rounded-xl p-2.5 text-zinc-300 hover:text-white bg-zinc-900/70 transition-all"
    : "hover:-translate-y-1 border border-dotted border-zinc-300 hover:border-zinc-900 rounded-xl p-2.5 text-zinc-700 hover:text-[#141414] bg-white transition-all shadow-2xs";

  return (
    <footer
      className={`relative z-10 w-full border-t border-b border-dotted px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${surfaceClass}`}
    >
      {/* Top editorial brand + mission statement */}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 px-2 sm:px-6 pt-12 pb-2 md:flex-row md:items-center md:gap-10">
        <Link
          to="/"
          aria-label="SIEME Technology Home"
          className="inline-flex flex-col items-center md:items-start gap-1.5 shrink-0 hover:opacity-80 transition-opacity"
        >
          <SiemeLogo className="h-6 w-auto" />
          <span className={`font-editorial text-base tracking-[-0.03em] ${mutedTextClass}`}>
            Intelligence Democratized.
          </span>
        </Link>

        <p className={`text-center text-xs sm:text-[13px] leading-relaxed md:text-left ${mutedTextClass}`}>
          At SIEME, we envision a future where the world&rsquo;s finest technology
          is not reserved for a privileged few &mdash; it is experienced by everyone.
          Across LVORA healthcare, SPACE workspaces, BEE enterprise suites, and
          intelligent consumer hardware, every creation is engineered with precision,
          elegance, and purpose to turn extraordinary innovation into an everyday reality.
        </p>
      </div>

      {/* Dotted directory section */}
      <div className="mx-auto max-w-7xl px-2 sm:px-6 py-8 md:py-10">
        <div className={`border-b border-dotted ${dividerClass}`} />

        <div className="py-10">
          {footerCategories.map((category) => (
            <div
              key={category.id}
              className="grid grid-cols-2 sm:grid-cols-4 gap-8 leading-6 md:flex md:flex-row md:justify-between"
            >
              {category.sections.map((section) => (
                <div key={section.id}>
                  <h3
                    id={`${category.id}-${section.id}-heading`}
                    className={`text-xl mb-3.5 ${headingClass}`}
                  >
                    {section.name}
                  </h3>
                  <ul
                    aria-labelledby={`${category.id}-${section.id}-heading`}
                    className="flex flex-col space-y-2.5"
                  >
                    {section.items.map((item) => (
                      <li key={item.label} className="flow-root">
                        {item.href ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={linkClass}
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link to={item.to} className={linkClass}>
                            {item.label}
                          </Link>
                        )}
                      </li>
                    ))}
                    {section.id === "legal" && (
                      <li className="flow-root">
                        <button
                          type="button"
                          onClick={() =>
                            window.dispatchEvent(new Event("sieme:open-cookie-consent"))
                          }
                          className={`${linkClass} text-left cursor-pointer`}
                        >
                          Cookie Preferences
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className={`border-b border-dotted ${dividerClass}`} />
      </div>

      {/* Dotted social links + Light/Top/Dark control pill */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-6 gap-y-5 px-2 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 px-2">
          <a
            aria-label={`Email ${siteConfig.contact.email}`}
            title={`Email ${siteConfig.contact.email}`}
            href={`mailto:${siteConfig.contact.email}`}
            className={iconTileClass}
          >
            <Mail strokeWidth={1.5} className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </a>

          {socialChannels.map((item) =>
            item.href ? (
              <a
                key={item.name}
                aria-label={item.name}
                title={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={iconTileClass}
              >
                <SocialIcon platform={item.platform} className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
            ) : (
              <Link
                key={item.name}
                aria-label={item.name}
                title={`${item.name} — Contact us`}
                to={`/contact?topic=${encodeURIComponent(item.name)}`}
                className={iconTileClass}
              >
                <SocialIcon platform={item.platform} className="h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
            )
          )}
        </div>

        <ThemeToggle theme={footerTheme} onThemeChange={setFooterTheme} />
      </div>

      {/* Centered copyright strip */}
      <div className="mx-auto mt-10 pb-8 flex max-w-7xl flex-col justify-between text-center text-xs px-2 sm:px-6">
        <div className={`flex flex-wrap flex-row items-center justify-center gap-1 ${mutedTextClass}`}>
          <span>&copy;</span>
          <span>{CURRENT_YEAR}</span>
          <span>Made with</span>
          <Heart
            className="text-[#d97757] mx-0.5 h-3.5 w-3.5 fill-[#d97757]"
            aria-hidden="true"
          />
          <span>by</span>
          <Link
            to="/"
            className={`font-semibold transition-colors ${isDark ? "text-white hover:text-zinc-300" : "text-[#141414] hover:text-zinc-600"}`}
          >
            {siteConfig.brand.name}
          </Link>
          <span>&middot;</span>
          <span>All rights reserved.</span>
        </div>
      </div>

      {/* Bottom privacy choices & legal disclosures bar */}
      <div className={`mx-auto max-w-7xl border-t border-dotted px-2 sm:px-6 pt-8 pb-12 ${dividerClass}`}>
        <div className="max-w-5xl space-y-4">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new Event("sieme:open-cookie-consent"))
            }
            className={`inline-flex items-center gap-2.5 text-xs font-medium transition-colors cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isDark
                ? "text-zinc-300 hover:text-white focus-visible:outline-white"
                : "text-zinc-800 hover:text-[#141414] focus-visible:outline-[#141414]"
            }`}
          >
            <svg
              width="28"
              height="13"
              viewBox="0 0 30 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="30" height="14" rx="7" fill="#0066FF" />
              <path
                d="M7.5 1.5H15.5L13.2 12.5H7.5C4.46243 12.5 2 10.0376 2 7C2 3.96243 4.46243 1.5 7.5 1.5Z"
                fill="#FFFFFF"
              />
              <path
                d="M5.7 7.1L7.6 9L11.4 5.1"
                stroke="#0066FF"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18.2 4.8L22.6 9.2M22.6 4.8L18.2 9.2"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <span>Your privacy choices</span>
          </button>

          <div
            className={`space-y-3 text-[11.5px] leading-[1.65] ${
              isDark ? "text-zinc-400" : "text-zinc-600"
            }`}
          >
            <p>
              SIEME TECHNOLOGY develops and operates the SIEME websites, software
              platforms (LVORA, SPACE, BEE), and connected hardware products.
              Cloud-hosted data is encrypted and backed up under standard schedules
              and fair usage limits; customers remain solely responsible for
              maintaining regular manual backups and security controls across any
              locally deployed infrastructure.
            </p>
            <p>
              Software subscription fees, renewals, licenses, and payments made to
              SIEME TECHNOLOGY / SIEME LVORA are final and non-refundable across all
              plans (applicable taxes / GST extra), and hardware product fees are
              eligible only for replacement in the event of verified manufacturing
              defects. All software, source code, interfaces, and any custom modules
              or integrations developed on the shared platform remain the exclusive
              intellectual property of SIEME TECHNOLOGY.
            </p>
            <p>
              The Services support—and do not replace—professional technical
              judgment and are provided &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; without warranties. Features described as &ldquo;coming
              soon&rdquo; or &ldquo;upcoming&rdquo; are roadmap items only. Read our{" "}
              <Link
                to="/privacy"
                className={`underline underline-offset-2 transition-colors ${
                  isDark ? "text-zinc-300 hover:text-white" : "text-zinc-800 hover:text-[#141414]"
                }`}
              >
                privacy notice
              </Link>{" "}
              and{" "}
              <Link
                to="/terms"
                className={`underline underline-offset-2 transition-colors ${
                  isDark ? "text-zinc-300 hover:text-white" : "text-zinc-800 hover:text-[#141414]"
                }`}
              >
                service terms
              </Link>{" "}
              (Last updated: October 2026), or contact{" "}
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className={`underline underline-offset-2 transition-colors ${
                  isDark ? "text-zinc-300 hover:text-white" : "text-zinc-800 hover:text-[#141414]"
                }`}
              >
                {siteConfig.contact.email}
              </a>{" "}
              for account data or legal requests.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
