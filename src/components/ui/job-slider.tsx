"use client";

import * as React from "react";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface JobRoleCard {
  role: string;
  status: string;
}

export interface JobSlideGroup {
  division: string;
  roles: JobRoleCard[];
}

const DEFAULT_JOB_SLIDES: JobSlideGroup[] = [
  {
    division: "01 // ENGINEERING & INTELLIGENT SYSTEMS",
    roles: [
      { role: "Frontend Systems Engineer", status: "No current openings" },
      { role: "Platform & Cloud Architect", status: "No current openings" },
      { role: "SIEME Intelligence Engineer", status: "No current openings" },
      { role: "Applied ML & Vision Engineer", status: "No current openings" },
      { role: "Distributed Systems Engineer", status: "No current openings" },
      { role: "Security & Infrastructure Lead", status: "No current openings" },
      { role: "Healthcare Systems Engineer", status: "No current openings" },
      { role: "Embedded Firmware Engineer", status: "No current openings" },
    ],
  },
  {
    division: "02 // PRODUCT, DESIGN & HARDWARE",
    roles: [
      { role: "Staff Product Designer", status: "No current openings" },
      { role: "Design Systems Architect", status: "No current openings" },
      { role: "Industrial Hardware Designer", status: "No current openings" },
      { role: "Wearable & Audio Systems Lead", status: "No current openings" },
      { role: "Technical Product Manager", status: "No current openings" },
      { role: "Motion & Interaction Designer", status: "No current openings" },
      { role: "Connected Mobility Lead", status: "No current openings" },
      { role: "Hardware Reliability Engineer", status: "No current openings" },
    ],
  },
  {
    division: "03 // ENTERPRISE OPERATIONS & GROWTH",
    roles: [
      { role: "Enterprise Solutions Architect", status: "No current openings" },
      { role: "Clinical Implementation Lead", status: "No current openings" },
      { role: "ERP Deployment Specialist", status: "No current openings" },
      { role: "Customer Success Director", status: "No current openings" },
      { role: "Talent & People Partner", status: "No current openings" },
      { role: "Security & Compliance Lead", status: "No current openings" },
      { role: "Developer Relations Lead", status: "No current openings" },
      { role: "Strategic Partnerships Lead", status: "No current openings" },
    ],
  },
];

export interface JobSliderProps {
  slides?: JobSlideGroup[];
  title?: string;
  titleAccent?: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
  selectedRole?: string;
  onSelectRole?: (role: string) => void;
  className?: string;
}

export default function JobSlider({
  slides = DEFAULT_JOB_SLIDES,
  title = "Discover roles across",
  titleAccent = "SIEME divisions",
  description = "We currently have no active openings. Select a role and we’ll add you to our Talent Network for upcoming cohorts!",
  imageSrc = "/careers-team-flag.jpg",
  imageAlt = "SIEME team celebrating together under a royal blue banner",
  selectedRole,
  onSelectRole,
  className,
}: JobSliderProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handlePrev = () =>
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  const handleNext = () =>
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));

  const activeGroup = slides[currentSlide];

  return (
    <section
      aria-label="SIEME Career Disciplines"
      className={cn(
        "w-full flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12",
        "rounded-2xl border border-zinc-200 bg-[#f8faff]",
        "shadow-[0_24px_60px_-32px_rgba(10,69,255,0.12)]",
        "py-10 px-6 sm:px-8 lg:px-10 relative min-h-[420px] transition-colors",
        className,
      )}
    >
      {/* Left Section — matches reference illustration + title + subtitle */}
      <div className="w-full lg:w-2/5 text-left space-y-4">
        <img
          src={imageSrc}
          alt={imageAlt}
          width={300}
          height={240}
          loading="lazy"
          className="w-64 sm:w-72 h-auto rounded-xl mx-auto lg:mx-0 mix-blend-multiply select-none"
        />

        <h2
          className="text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.08] font-semibold tracking-[-0.03em] text-[#111111]"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {title}{" "}
          {titleAccent ? (
            <span className="text-[#0176d3]">{titleAccent}</span>
          ) : null}
        </h2>

        <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Right Section — Slider Track + Arrows */}
      <div className="w-full lg:w-[54%] flex flex-col gap-3 mt-4 lg:mt-0">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0176d3]">
            {activeGroup?.division}
          </span>
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Career discipline groups"
          >
            {slides.map((group, idx) => (
              <button
                key={group.division}
                type="button"
                role="tab"
                aria-selected={currentSlide === idx}
                aria-label={`Show ${group.division}`}
                onClick={() => setCurrentSlide(idx)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                  currentSlide === idx
                    ? "w-6 bg-[#0a45ff]"
                    : "w-2 bg-zinc-300 hover:bg-zinc-400",
                )}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center relative">
          {/* Prev Arrow */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Previous role category"
            onClick={handlePrev}
            className="
              absolute left-1.5 sm:-left-5 top-1/2 -translate-y-1/2 z-10
              h-9 w-9 sm:h-10 sm:w-10 rounded-full
              bg-white border border-zinc-200 shadow-md
              hover:border-[#0a45ff]/50 hover:bg-[#f4f7ff] text-[#111111] hover:text-[#0a45ff]
              cursor-pointer transition-all
            "
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </Button>

          {/* Slider */}
          <div className="overflow-hidden w-full rounded-xl">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {slides.map((group, i) => (
                <div
                  key={group.division || i}
                  className="
                    grid grid-cols-1 sm:grid-cols-2 gap-4
                    min-w-full p-4 rounded-xl
                    bg-[#eef3ff]/75 border border-[#0a45ff]/10
                  "
                >
                  {group.roles.map((job) => {
                    const isSelected = selectedRole === job.role;
                    return (
                      <Card
                        key={job.role}
                        className={cn(
                          "text-center shadow-sm p-0 rounded-xl transition-all duration-200 overflow-hidden",
                          isSelected
                            ? "bg-white border-[#0a45ff] ring-2 ring-[#0a45ff]/15 shadow-[0_12px_28px_-14px_rgba(10,69,255,0.22)]"
                            : "bg-white border-zinc-200 hover:border-[#0a45ff]/45 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-16px_rgba(10,69,255,0.18)]",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectRole?.(job.role)}
                          aria-pressed={isSelected}
                          className="w-full h-full p-4 text-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0a45ff] rounded-xl block"
                        >
                          <span
                            className={cn(
                              "block text-base font-semibold leading-snug tracking-[-0.015em] transition-colors",
                              isSelected
                                ? "text-[#0a45ff]"
                                : "text-[#111111] group-hover:text-[#0176d3]",
                            )}
                          >
                            {job.role}
                          </span>
                          <span className="block text-xs sm:text-sm text-zinc-500 mt-1">
                            {job.status}
                          </span>
                        </button>
                      </Card>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Next Arrow */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Next role category"
            onClick={handleNext}
            className="
              absolute right-1.5 sm:-right-5 top-1/2 -translate-y-1/2 z-10
              h-9 w-9 sm:h-10 sm:w-10 rounded-full
              bg-white border border-zinc-200 shadow-md
              hover:border-[#0a45ff]/50 hover:bg-[#f4f7ff] text-[#111111] hover:text-[#0a45ff]
              cursor-pointer transition-all
            "
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
