"use client";

import * as React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import {
  SIEME_PRODUCTS,
  type SiemeProduct,
} from "@/data/sieme-products";
import { cn } from "@/lib/utils";

export default function ProductDetailShowcase({
  product,
}: {
  product: SiemeProduct;
}) {
  const otherProducts = SIEME_PRODUCTS.filter((p) => p.slug !== product.slug);
  const gridColsClass =
    product.pillars.length === 3
      ? "grid-cols-1 md:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className="bg-white text-[#111111]">
      {/* 1. HERO HEADER BAND (SIEME Palette & Typography) */}
      <section className="px-6 sm:px-8 lg:px-12 pt-10 pb-12 md:pt-14 md:pb-16 max-w-7xl mx-auto">
        <div className="mb-8">
          <Link
            to="/product"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-600 hover:text-[#0a45ff] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Product</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]"
                aria-hidden="true"
              />
              <span>{product.eyebrow}</span>
            </div>

            <h1
              className="text-[clamp(2.4rem,5.2vw,4.35rem)] leading-[1.03] font-semibold tracking-[-0.034em] text-[#111111]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {product.headlineFirst}
              <span className="block text-[#0176d3]">
                {product.headlineAccent}
              </span>
            </h1>

            <p className="text-base sm:text-xl leading-relaxed text-zinc-600 max-w-2xl">
              {product.lead}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to={`/contact?topic=${encodeURIComponent(product.name)}#schedule-demo`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
              >
                <span>Join Waitlist</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/intelligence"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 hover:border-[#0a45ff]/40 hover:text-[#0a45ff] px-5 py-3 text-sm font-semibold text-[#111111] transition-colors"
              >
                <span>SIEME Intelligence</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-[28px] bg-gradient-to-br from-[#f4f8ff] via-white to-[#eaf2ff] border border-sky-200/80 p-5 sm:p-6 shadow-[0_28px_70px_-28px_rgba(3,45,96,0.2)]">
              <div
                className={cn(
                  "rounded-2xl overflow-hidden bg-white border border-sky-100 flex items-center justify-center",
                  product.imageAspect === "square"
                    ? "aspect-square max-h-[340px] mx-auto"
                    : "aspect-[2/1] p-2 sm:p-3"
                )}
              >
                <img
                  src={product.imageSrc}
                  alt={product.imageAlt}
                  className={cn(
                    "w-full h-full blur-[2px] scale-[1.03]",
                    product.imageAspect === "square"
                      ? "object-cover"
                      : "object-contain"
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PILLARS GRID (Matching reference layout in SIEME palette) */}
      <section className="border-t border-zinc-200 px-6 sm:px-8 lg:px-12 py-12 md:py-16 max-w-7xl mx-auto space-y-10">
        <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
          {product.name}
        </div>

        <div className={cn("grid gap-6 lg:gap-8", gridColsClass)}>
          {product.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-zinc-200/90 bg-white p-6 sm:p-7 shadow-[0_12px_32px_-20px_rgba(3,45,96,0.12)]"
            >
              <h2
                className="text-xl font-semibold tracking-[-0.025em] text-[#0176d3]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {pillar.title}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        {/* 3. EDITORIAL SUMMARY STATEMENT + CHECKLIST */}
        <div className="rounded-3xl bg-gradient-to-br from-[#f4f8ff] via-white to-[#edf4ff] border border-sky-200/80 p-8 sm:p-12 space-y-8 shadow-[0_20px_50px_-28px_rgba(3,45,96,0.15)]">
          <p
            className="text-xl sm:text-3xl font-semibold leading-[1.32] tracking-[-0.025em] text-[#111111] max-w-4xl"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            {product.statement}
          </p>

          <ul className="space-y-3.5 pt-6 border-t border-sky-200/70">
            {product.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm sm:text-base text-zinc-700"
              >
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#e6f1ff] text-[#0176d3] flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. CONTINUE EXPLORING SIBLING PRODUCTS */}
      <section className="border-t border-zinc-200 bg-zinc-50/70 px-6 sm:px-8 lg:px-12 py-12 md:py-16">
        <div className="max-w-7xl mx-auto space-y-6">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600">
            Explore more from SIEME
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {otherProducts.map((item) => (
              <Link
                key={item.slug}
                to={`/product/${item.slug}`}
                className="group rounded-2xl border border-zinc-200 bg-white p-6 flex items-center justify-between gap-4 hover:border-[#0a45ff]/50 hover:shadow-[0_16px_40px_-22px_rgba(10,69,255,0.2)] transition-all"
              >
                <div className="space-y-1">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0176d3]">
                    {item.name}
                  </div>
                  <div
                    className="text-lg sm:text-xl font-semibold text-[#111111] tracking-[-0.02em]"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    {item.headlineFirst} {item.headlineAccent}
                  </div>
                </div>
                <span className="w-10 h-10 rounded-full bg-zinc-100 group-hover:bg-[#0a45ff] text-[#111111] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
