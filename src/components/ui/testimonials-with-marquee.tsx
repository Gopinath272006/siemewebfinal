"use client";

import * as React from "react";
import { useRef } from "react";
import { motion } from "motion/react";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import {
  AnimatedTestimonials,
  type TestimonialItem,
} from "@/components/ui/testimonials-with-marquee-utils/animated-testimonials";

const defaultTestimonials: TestimonialItem[] = [
  {
    name: "Sarah Mitchell",
    handle: "Product Designer",
    description:
      "The attention to detail is incredible. Every interaction feels polished and intentional. My clients are always impressed with the final results.",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "David Chen",
    handle: "Frontend Developer",
    description:
      "Best component library I've used. Clean code, great performance, and the documentation actually makes sense. Saved me weeks of development time.",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Maria Santos",
    handle: "Creative Director",
    description:
      "Finally found a tool that bridges the gap between design and development. The animations are smooth and the customization options are endless.",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "James Anderson",
    handle: "Full Stack Engineer",
    description:
      "Integration was seamless. No bloat, no unnecessary dependencies. Just clean, performant components that work exactly as expected.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Priya Sharma",
    handle: "UI/UX Designer",
    description:
      "The design system is thoughtfully crafted. Every component feels cohesive and the accessibility features are built-in from the start.",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Alex Turner",
    handle: "Tech Lead",
    description:
      "Our team productivity doubled after switching. The components are reliable, well-tested, and the support has been exceptional.",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
  },
];

export interface TestimonialsMarqueeProps {
  title?: string;
  subtitle?: string;
  data?: TestimonialItem[];
  showStars?: boolean;
}

export default function TestimonialsMarquee({
  title = "Trusted by developers worldwide",
  subtitle = "See what developers and designers are saying about their experience building with our components.",
  data = defaultTestimonials,
  showStars = false,
}: TestimonialsMarqueeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isConstrained = getIsConstrainedDevice();
  const prefersReduced = getPrefersReducedMotion();
  const inView = useElementInView(sectionRef, {
    once: true,
    threshold: 0.1,
    disabled: prefersReduced,
  });
  const titleWords = title.split(" ");

  return (
    <section ref={sectionRef} className="relative w-full bg-background">
      <div className="relative z-10 flex flex-col items-center w-full">
        <div className="flex flex-col items-center gap-4 text-center py-12 md:py-16">
          <h2 className="text-4xl md:text-6xl font-bold text-foreground tracking-tight">
            {titleWords.map((word, index) => (
              <React.Fragment key={`title-${word}-${index}`}>
                <motion.span
                  initial={
                    prefersReduced
                      ? false
                      : isConstrained
                        ? { opacity: 0, y: 10 }
                        : { opacity: 0, filter: "blur(6px)", y: 12 }
                  }
                  animate={
                    prefersReduced || inView
                      ? isConstrained
                        ? { opacity: 1, y: 0 }
                        : { opacity: 1, filter: "blur(0px)", y: 0 }
                      : isConstrained
                        ? { opacity: 0, y: 10 }
                        : { opacity: 0, filter: "blur(6px)", y: 12 }
                  }
                  transition={{
                    duration: isConstrained ? 0.25 : 0.4,
                    delay: prefersReduced ? 0 : index * (isConstrained ? 0.03 : 0.08),
                    ease: "easeInOut",
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
                {index < titleWords.length - 1 ? " " : null}
              </React.Fragment>
            ))}
          </h2>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={prefersReduced || inView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.5 }}
            className="text-base md:text-lg text-muted-foreground max-w-2xl px-4"
          >
            {subtitle}
          </motion.p>
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={
            prefersReduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          transition={{ duration: 0.6, delay: prefersReduced ? 0 : 0.65 }}
          className="w-full"
        >
          <AnimatedTestimonials data={data} showStars={showStars} />
        </motion.div>
      </div>
    </section>
  );
}
