"use client";

import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Headphones, Mail, Phone, type LucideIcon } from "lucide-react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import * as d3 from "d3";
import { feature } from "topojson-client";
import type {
  GeometryCollection,
  GeometryObject,
  Topology,
} from "topojson-specification";
import type { GeoPermissibleObjects } from "d3";
import worldAtlasData from "world-atlas/countries-110m.json";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { submitToWeb3Forms } from "@/lib/web3forms";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";

const smoothEase = [0.22, 1, 0.36, 1] as const;

export interface ContactLinkItem {
  icon: LucideIcon;
  label: string;
  href?: string;
}

const configuredPhone = siteConfig.contact.phone as string | null;
const configuredAddress = siteConfig.contact.address as string | null;

const DEFAULT_CONTACT_LINKS: ContactLinkItem[] = [
  {
    icon: Mail,
    label: siteConfig.contact.email,
    href: `mailto:${siteConfig.contact.email}`,
  },
  {
    icon: Phone,
    label: configuredPhone || siteConfig.contact.phonePlaceholderNotice,
    href: configuredPhone
      ? `tel:${configuredPhone.replace(/[^+\d]/g, "")}`
      : `mailto:${siteConfig.contact.email}?subject=Phone%20Request`,
  },
  {
    icon: Headphones,
    label: configuredAddress || siteConfig.contact.addressPlaceholderNotice,
    href: `mailto:${siteConfig.contact.email}?subject=Support%20%26%20Office%20Details`,
  },
];

export interface GlobeWireframeProps {
  width?: number;
  height?: number;
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  graticuleColor?: string;
  graticuleOpacity?: number;
  sphereOutlineColor?: string;
  sphereOutlineWidth?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  rotateToLocation?: string | [number, number];
  rotateCities?: string[];
  rotationSpeed?: number;
  initialRotation?: [number, number];
  enableInteraction?: boolean;
  showGraticule?: boolean;
  countryFillColor?: string;
  countryHoverColor?: string;
  variant?: "wireframe" | "wireframesolid" | "solid";
  scale?: number;
  backgroundColor?: string;
}

interface GeoFeature {
  type: string;
  geometry: GeometryObject;
  properties: Record<string, unknown>;
}

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection;
  };
}

interface CustomProjection extends d3.GeoProjection {
  alpha(value: number): CustomProjection;
  alpha(): number;
}

const cityCoordinates: Record<string, [number, number]> = {
  "san francisco": [37.7749, -122.4194],
  "new york": [40.7128, -74.006],
  london: [51.5074, -0.1278],
  tokyo: [35.6762, 139.6503],
  paris: [48.8566, 2.3522],
  moscow: [55.7558, 37.6176],
  dubai: [25.2048, 55.2708],
  singapore: [1.3521, 103.8198],
  sydney: [-33.8688, 151.2093],
  mumbai: [19.076, 72.8777],
  "los angeles": [34.0522, -118.2437],
  chicago: [41.8781, -87.6298],
};

function orthographicRaw(x: number, y: number): [number, number] {
  const cosy = Math.cos(y);
  return [cosy * Math.sin(x), Math.sin(y)];
}

function equirectangularRaw(lambda: number, phi: number): [number, number] {
  return [lambda, phi];
}

function interpolateProjection(
  raw0: (lambda: number, phi: number) => [number, number],
  raw1: (lambda: number, phi: number) => [number, number],
): CustomProjection {
  let t = 0;

  const createRawProjection = (
    alpha: number,
  ): ((lambda: number, phi: number) => [number, number]) => {
    return (lambda: number, phi: number): [number, number] => {
      const [x0, y0] = raw0(lambda, phi);
      const [x1, y1] = raw1(lambda, phi);
      return [x0 + alpha * (x1 - x0), y0 + alpha * (y1 - y0)];
    };
  };

  const projection = d3.geoProjection(
    createRawProjection(t),
  ) as unknown as CustomProjection;

  const alphaMethod = ((value?: number): CustomProjection | number => {
    if (value !== undefined) {
      t = +value;
      const newProjection = d3.geoProjection(
        createRawProjection(t),
      ) as unknown as CustomProjection;

      if (projection.scale()) newProjection.scale(projection.scale());
      if (projection.translate())
        newProjection.translate(projection.translate());
      if (projection.rotate()) newProjection.rotate(projection.rotate());
      if (projection.precision())
        newProjection.precision(projection.precision());

      newProjection.alpha = alphaMethod as CustomProjection["alpha"];

      return newProjection;
    }
    return t;
  }) as CustomProjection["alpha"];

  projection.alpha = alphaMethod;

  return projection;
}

function getBundledWorldCountries(): GeoFeature[] {
  try {
    const topology = worldAtlasData as unknown as WorldAtlasTopology;
    return feature(topology, topology.objects.countries)
      .features as unknown as GeoFeature[];
  } catch {
    return [];
  }
}

export function GlobeWireframe({
  width,
  height,
  className = "aspect-square w-full max-w-150",
  strokeColor = "#032d60",
  strokeWidth = 0.75,
  graticuleColor = "#0176d3",
  graticuleOpacity = 0.16,
  sphereOutlineColor = "#0176d3",
  sphereOutlineWidth = 1.25,
  autoRotate = true,
  autoRotateSpeed = 0.45,
  rotateToLocation,
  rotateCities = [],
  rotationSpeed = 3000,
  initialRotation = [-72, -18],
  enableInteraction = true,
  showGraticule = true,
  countryFillColor,
  countryHoverColor,
  variant = "wireframesolid",
  scale = 1,
  backgroundColor,
}: GlobeWireframeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [worldData] = useState<GeoFeature[]>(() => getBundledWorldCountries());
  const [rotation, setRotation] = useState<[number, number]>(initialRotation);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState([0, 0]);
  const [isVisible, setIsVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const rotationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const rotationAnimFrame = useRef<number | null>(null);
  const rotationStartTime = useRef<number | null>(null);
  const rotationFrom = useRef<[number, number]>([0, 0]);
  const rotationTo = useRef<[number, number]>([0, 0]);
  const animationFrame = useRef<number | null>(null);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const rotationRef = useRef(rotation);
  const reducedMotion = getPrefersReducedMotion();
  const isConstrained = getIsConstrainedDevice();

  useEffect(() => {
    rotationRef.current = rotation;
  }, [rotation]);

  const useResponsive = !width && !height;
  const finalWidth = useResponsive ? dimensions.width : width || 800;
  const finalHeight = useResponsive ? dimensions.height : height || 500;

  const defaultStrokeColor = strokeColor || "#032d60";
  const defaultGraticuleColor = graticuleColor || "#0176d3";
  const defaultSphereOutlineColor = sphereOutlineColor || "#0176d3";
  const defaultCountryFillColor =
    countryFillColor || (variant === "solid" ? "#0176d3" : "none");
  const defaultBackgroundColor = backgroundColor || "transparent";

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    const updateDimensions = () => {
      if (container && useResponsive) {
        const nextWidth = container.offsetWidth || 420;
        setDimensions({ width: nextWidth, height: nextWidth });
      }
    };

    updateDimensions();

    if (useResponsive && typeof ResizeObserver !== "undefined") {
      resizeObserver.current = new ResizeObserver(updateDimensions);
      resizeObserver.current.observe(container);
    }

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (entry) setIsVisible(entry.isIntersecting);
        },
        { threshold: 0.1 },
      );
      observer.observe(container);
    }

    return () => {
      if (resizeObserver.current) {
        resizeObserver.current.disconnect();
      }
      if (observer) {
        observer.unobserve(container);
        observer.disconnect();
      }
    };
  }, [useResponsive]);

  useEffect(() => {
    if (
      !autoRotate ||
      reducedMotion ||
      !isVisible ||
      isDragging ||
      rotateCities.length > 0
    ) {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
      return;
    }

    let lastFrameTime = 0;
    const minFrameMs = isConstrained ? 80 : 0;
    const stepDeg = isConstrained ? autoRotateSpeed * 2.2 : autoRotateSpeed;

    const rotate = (now: number) => {
      if (now - lastFrameTime >= minFrameMs) {
        lastFrameTime = now;
        setRotation((prev) => [(prev[0] + stepDeg) % 360, prev[1]]);
      }
      animationFrame.current = requestAnimationFrame(rotate);
    };

    animationFrame.current = requestAnimationFrame(rotate);

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [
    autoRotate,
    autoRotateSpeed,
    isConstrained,
    reducedMotion,
    isVisible,
    isDragging,
    rotateCities.length,
  ]);

  const animateRotationTo = useCallback(
    (target: [number, number], duration = 1200) => {
      if (rotationAnimFrame.current) {
        cancelAnimationFrame(rotationAnimFrame.current);
      }

      if (isConstrained || reducedMotion) {
        setRotation(target);
        return;
      }

      rotationFrom.current = rotationRef.current;
      rotationTo.current = target;
      rotationStartTime.current = performance.now();

      const animate = (time: number) => {
        const elapsed = time - (rotationStartTime.current || 0);
        const t = Math.min(elapsed / duration, 1);

        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const lon =
          rotationFrom.current[0] +
          (rotationTo.current[0] - rotationFrom.current[0]) * eased;

        const lat =
          rotationFrom.current[1] +
          (rotationTo.current[1] - rotationFrom.current[1]) * eased;

        setRotation([lon, lat]);

        if (t < 1) {
          rotationAnimFrame.current = requestAnimationFrame(animate);
        }
      };

      rotationAnimFrame.current = requestAnimationFrame(animate);
    },
    [isConstrained, reducedMotion],
  );

  useEffect(() => {
    if (rotateCities.length === 0 || !isVisible || reducedMotion) return;

    const rotateToNextCity = () => {
      const nextIndex = (currentCityIndex + 1) % rotateCities.length;
      const city = rotateCities[nextIndex].toLowerCase();
      const coordinates = cityCoordinates[city];

      if (coordinates) {
        animateRotationTo(
          [-coordinates[1], -coordinates[0]],
          rotationSpeed * 0.6,
        );
        setCurrentCityIndex(nextIndex);
      }
    };

    const city = rotateCities[currentCityIndex].toLowerCase();
    const coordinates = cityCoordinates[city];

    if (coordinates) {
      animateRotationTo(
        [-coordinates[1], -coordinates[0]],
        rotationSpeed * 0.6,
      );
    }

    rotationInterval.current = setInterval(rotateToNextCity, rotationSpeed);

    return () => {
      if (rotationInterval.current) clearInterval(rotationInterval.current);
    };
  }, [
    rotateCities,
    currentCityIndex,
    rotationSpeed,
    isVisible,
    reducedMotion,
    animateRotationTo,
  ]);

  const [prevRotateToLocation, setPrevRotateToLocation] =
    useState(rotateToLocation);

  if (prevRotateToLocation !== rotateToLocation) {
    setPrevRotateToLocation(rotateToLocation);
    if (rotateToLocation) {
      let coordinates: [number, number];
      if (typeof rotateToLocation === "string") {
        const city = rotateToLocation.toLowerCase();
        coordinates = cityCoordinates[city] || [0, 0];
      } else {
        coordinates = rotateToLocation;
      }
      setRotation([-coordinates[1], -coordinates[0]]);
    }
  }

  const handleMouseDown = (event: React.MouseEvent) => {
    if (!enableInteraction) return;
    setIsDragging(true);
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setLastMouse([event.clientX - rect.left, event.clientY - rect.top]);
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging || !enableInteraction) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    const currentMouse = [event.clientX - rect.left, event.clientY - rect.top];
    const dx = currentMouse[0] - lastMouse[0];
    const dy = currentMouse[1] - lastMouse[1];
    const sensitivity = 0.5;

    setRotation((prev) => [
      prev[0] + dx * sensitivity,
      Math.max(-90, Math.min(90, prev[1] - dy * sensitivity)),
    ]);

    setLastMouse(currentMouse);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (!svgRef.current || worldData.length === 0 || !isVisible) return;
    if (useResponsive && dimensions.width === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    let finalCountryFill = "none";
    let finalStrokeWidth = strokeWidth;
    let finalOpacity = 0.85;
    let renderGraticule = showGraticule;
    let finalGraticuleOpacity = graticuleOpacity;
    let finalSphereOutlineWidth = sphereOutlineWidth;

    if (variant === "wireframe") {
      finalCountryFill = "none";
      finalStrokeWidth = strokeWidth;
      finalOpacity = 0.9;
      renderGraticule = showGraticule;
      finalGraticuleOpacity = graticuleOpacity;
      finalSphereOutlineWidth = sphereOutlineWidth;
    } else if (variant === "wireframesolid") {
      finalCountryFill = "none";
      finalStrokeWidth = strokeWidth;
      finalOpacity = 0.85;
      renderGraticule = showGraticule;
      finalGraticuleOpacity = graticuleOpacity;
      finalSphereOutlineWidth = sphereOutlineWidth;
    } else if (variant === "solid") {
      finalCountryFill = defaultCountryFillColor;
      finalStrokeWidth = strokeWidth * 0.5;
      finalOpacity = 0.3;
      renderGraticule = false;
      finalGraticuleOpacity = 0;
      finalSphereOutlineWidth = 1.5;
    }

    if (defaultBackgroundColor !== "transparent") {
      const radius = (Math.min(finalWidth, finalHeight) / 2) * scale * 0.9;
      svg
        .append("circle")
        .attr("cx", finalWidth / 2)
        .attr("cy", finalHeight / 2)
        .attr("r", radius)
        .attr("fill", defaultBackgroundColor);
    }

    let projection: d3.GeoProjection | CustomProjection;
    const path = d3.geoPath();

    if (variant === "wireframe") {
      const baseScale = Math.min(finalWidth, finalHeight) / 2;
      projection = interpolateProjection(orthographicRaw, equirectangularRaw)
        .scale(baseScale * 0.9 * scale)
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([rotation[0], rotation[1]])
        .precision(isConstrained ? 0.8 : 0.1);

      (projection as CustomProjection).alpha(0);
      path.projection(projection);
    } else {
      projection = d3
        .geoOrthographic()
        .scale((Math.min(finalWidth, finalHeight) / 2) * scale * 0.9)
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([rotation[0], rotation[1]])
        .precision(isConstrained ? 0.8 : 0.1);

      path.projection(projection);
    }

    if (renderGraticule && finalGraticuleOpacity > 0) {
      try {
        const graticule = d3.geoGraticule();
        const graticulePath = path(graticule());
        if (graticulePath) {
          svg
            .append("path")
            .datum(graticule())
            .attr("d", graticulePath)
            .attr("fill", "none")
            .attr("stroke", defaultGraticuleColor)
            .attr("stroke-width", 0.75)
            .attr("opacity", finalGraticuleOpacity);
        }
      } catch {
        // Ignore projection edge errors
      }
    }

    svg
      .selectAll(".country")
      .data(worldData)
      .enter()
      .append("path")
      .attr("class", "country")
      .attr("d", (d: GeoFeature) => {
        try {
          const pathString = path(d as unknown as GeoPermissibleObjects);
          if (!pathString) return "";
          if (
            typeof pathString === "string" &&
            (pathString.includes("NaN") || pathString.includes("Infinity"))
          ) {
            return "";
          }
          return pathString;
        } catch {
          return "";
        }
      })
      .attr("fill", finalCountryFill)
      .attr("stroke", defaultStrokeColor)
      .attr("stroke-width", finalStrokeWidth)
      .attr("opacity", finalOpacity)
      .style("visibility", function (this: SVGPathElement) {
        const pathData = d3.select(this).attr("d");
        return pathData && pathData.length > 0 && !pathData.includes("NaN")
          ? "visible"
          : "hidden";
      })
      .on("mouseenter", function (this: SVGPathElement) {
        if (countryHoverColor && variant === "solid") {
          d3.select(this).attr("fill", countryHoverColor);
        }
      })
      .on("mouseleave", function (this: SVGPathElement) {
        if (variant === "solid") {
          d3.select(this).attr("fill", finalCountryFill);
        }
      });

    try {
      const sphereOutline = path({ type: "Sphere" });
      if (sphereOutline) {
        svg
          .append("path")
          .datum({ type: "Sphere" })
          .attr("d", sphereOutline)
          .attr("fill", "none")
          .attr("stroke", defaultSphereOutlineColor)
          .attr("stroke-width", finalSphereOutlineWidth)
          .attr("opacity", 0.35);
      }
    } catch {
      // Ignore sphere outline edge errors
    }
  }, [
    worldData,
    rotation,
    isVisible,
    finalWidth,
    finalHeight,
    defaultStrokeColor,
    strokeWidth,
    defaultGraticuleColor,
    graticuleOpacity,
    defaultSphereOutlineColor,
    sphereOutlineWidth,
    showGraticule,
    defaultCountryFillColor,
    countryHoverColor,
    variant,
    scale,
    defaultBackgroundColor,
    useResponsive,
    dimensions.width,
    isConstrained,
  ]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <svg
        ref={svgRef}
        width={finalWidth}
        height={finalHeight}
        role="img"
        aria-label="Interactive global wireframe representing SIEME worldwide reach"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className={
          useResponsive
            ? "w-full h-full opacity-0 transition-opacity duration-1000"
            : ""
        }
        style={{
          cursor: enableInteraction
            ? isDragging
              ? "grabbing"
              : "grab"
            : "default",
          opacity: useResponsive ? (dimensions.width > 0 ? 1 : 0) : 1,
        }}
      />
    </div>
  );
}

export const FormDots = React.forwardRef<
  React.ComponentRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(
  (
    { className, orientation = "horizontal", decorative = true, ...props },
    ref,
  ) => {
    const isHorizontal = orientation === "horizontal";
    return (
      <SeparatorPrimitive.Root
        ref={ref}
        decorative={decorative}
        orientation={orientation}
        className={cn(
          "shrink-0 flex items-center justify-center overflow-hidden",
          isHorizontal ? "w-full" : "h-full",
          className,
        )}
        {...props}
      >
        <div
          className={cn("relative", isHorizontal ? "w-full h-4" : "h-full w-4")}
        >
          <div
            className={cn("absolute inset-0 bg-repeat text-zinc-300")}
            style={{
              backgroundImage:
                "radial-gradient(circle, currentColor 0.9px, transparent 0.9px)",
              backgroundSize: isHorizontal ? "6px 100%" : "100% 6px",
              maskImage: isHorizontal
                ? "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)"
                : "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
            }}
          />
        </div>
      </SeparatorPrimitive.Root>
    );
  },
);
FormDots.displayName = "FormDots";

export interface ContactFormValues {
  name: string;
  email: string;
  company: string;
  phone: string;
  productInterest: string;
  teamSize: string;
  message: string;
  consentGiven: boolean;
  honeypot: string;
}

export interface ContactWithGlobeProps {
  id?: string;
  formSectionId?: string;
  title?: string;
  titleAccent?: string;
  description?: string;
  getInTouchHeading?: string;
  getInTouchDescription?: string;
  formTitle?: string;
  formDescription?: string;
  submitLabel?: string;
  submittingLabel?: string;
  contactLinks?: ContactLinkItem[];
  supportTopics?: string[];
  productOptions?: string[];
  teamSizeOptions?: string[];
  values?: ContactFormValues;
  topic?: string;
  submitting?: boolean;
  submitted?: boolean;
  errorMessage?: string;
  onFieldChange?: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  onSelectTopic?: (topicTitle: string) => void;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  turnstileSlot?: React.ReactNode;
  className?: string;
}

const DEFAULT_PRODUCT_OPTIONS = [
  "LVORA (Healthcare)",
  "SPACE (Private Meetings & HR)",
  "BEE (Enterprise ERP)",
  "INTELLIGENT CONSUMER PRODUCTS (Waitlist)",
  "SIEME Intelligence",
  "Careers / Recruitment",
  "General Enquiry",
];

const DEFAULT_TEAM_SIZE_OPTIONS = [
  "1–10",
  "11–50",
  "51–200",
  "201–1000",
  "1000+",
];

const DEFAULT_SUPPORT_TOPICS = [
  "Product support",
  "Warranty",
  "Technical support",
  "General enquiries",
];

export default function ContactWithGlobe({
  id = "contact",
  formSectionId = "schedule-demo",
  title = "Let’s",
  titleAccent = "talk.",
  description = "Reach out for support, partnerships, early access, or a tailored walkthrough across our SaaS and hardware ecosystem.",
  getInTouchHeading = "Get in touch",
  getInTouchDescription = "Reach out via any channel below. Our specialists typically reply within one business day.",
  formTitle = "Schedule demo & Send a message",
  formDescription = "Fill out the form and we'll get back to you promptly.",
  submitLabel = "Schedule Demo",
  submittingLabel = "Sending...",
  contactLinks = DEFAULT_CONTACT_LINKS,
  supportTopics = DEFAULT_SUPPORT_TOPICS,
  productOptions = DEFAULT_PRODUCT_OPTIONS,
  teamSizeOptions = DEFAULT_TEAM_SIZE_OPTIONS,
  values,
  topic = "",
  submitting = false,
  submitted = false,
  errorMessage = "",
  onFieldChange,
  onSelectTopic,
  onSubmit,
  turnstileSlot,
  className,
}: ContactWithGlobeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = getPrefersReducedMotion();
  const hasObserver = typeof IntersectionObserver !== "undefined";
  const inView = useElementInView(sectionRef, {
    once: true,
    threshold: 0.08,
    disabled: prefersReduced,
  });
  const shouldAnimate = hasObserver && !prefersReduced;

  const [localValues, setLocalValues] = useState<ContactFormValues>({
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
  const [localSubmitted, setLocalSubmitted] = useState(false);
  const [localSubmitting, setLocalSubmitting] = useState(false);
  const [localErrorMessage, setLocalErrorMessage] = useState("");

  const formValues = values ?? localValues;
  const isSubmitted = values ? submitted : localSubmitted;
  const isSubmitting = onSubmit ? submitting : localSubmitting;
  const resolvedErrorMessage = onSubmit ? errorMessage : localErrorMessage;

  const handleInternalChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    if (onFieldChange) {
      onFieldChange(e);
      return;
    }
    const target = e.target;
    const isCheckbox =
      target instanceof HTMLInputElement && target.type === "checkbox";
    setLocalValues((prev) => ({
      ...prev,
      [target.name]: isCheckbox ? target.checked : target.value,
    }));
  };

  const handleTopicPick = (pickedTopic: string) => {
    if (onSelectTopic) {
      onSelectTopic(pickedTopic);
      return;
    }
    setLocalValues((prev) => ({
      ...prev,
      productInterest: pickedTopic,
      message: `${pickedTopic}: `,
    }));
    setLocalSubmitted(false);
  };

  const handleInternalSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    if (onSubmit) {
      onSubmit(e);
      return;
    }
    e.preventDefault();
    if (localValues.honeypot.trim()) {
      setLocalSubmitted(true);
      return;
    }

    setLocalSubmitting(true);
    setLocalSubmitted(false);
    setLocalErrorMessage("");

    try {
      const resolvedTopic =
        topic || localValues.productInterest || "General Enquiry";
      await submitToWeb3Forms({
        subject: `SIEME Contact: ${resolvedTopic}`,
        replyTo: localValues.email,
        fields: {
          inquiry_type: "contact",
          name: localValues.name,
          email: localValues.email,
          company: localValues.company,
          phone: localValues.phone,
          topic: resolvedTopic,
          product_interest: localValues.productInterest,
          team_size: localValues.teamSize,
          message: localValues.message,
          consent_given: localValues.consentGiven,
        },
      });
      setLocalSubmitted(true);
      setLocalValues({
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
      setLocalErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : `Unable to submit right now. Please email ${siteConfig.contact.email}.`,
      );
    } finally {
      setLocalSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-[#fafafa] border border-zinc-200 rounded-xl px-4 py-2.5 text-sm text-[#111111] placeholder:text-zinc-500 outline-none focus:bg-white focus:border-[#0a45ff] focus:ring-2 focus:ring-[#0a45ff]/12 transition-all duration-200";
  const labelClass =
    "font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-zinc-600";

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-label="Contact SIEME"
      className={cn(
        "relative w-full bg-white text-zinc-950 overflow-hidden py-14 md:py-20",
        className,
      )}
    >
      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        {/* Centered Header matching About Us typography & palette */}
        <div className="flex flex-col items-center text-center gap-4 mb-12 md:mb-14">
          <motion.h1
            initial={shouldAnimate ? { opacity: 0, y: 14 } : false}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.8, delay: 0.1, ease: smoothEase }}
            className="text-[clamp(2.25rem,5.2vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.032em] text-[#111111] text-balance"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            {title}{" "}
            {titleAccent ? (
              <span className="text-[#0176d3]">{titleAccent}</span>
            ) : null}
          </motion.h1>

          <motion.p
            initial={shouldAnimate ? { opacity: 0, y: 14 } : false}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.8, delay: 0.2, ease: smoothEase }}
            className="text-base sm:text-lg text-zinc-600 max-w-xl leading-relaxed tracking-[-0.01em]"
          >
            {description}
          </motion.p>
        </div>

        {/* Two-column layout: Left channels + Globe | Right Form Card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 max-w-6xl mx-auto items-start">
          {/* Left Column */}
          <motion.div
            initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.85, delay: 0.15, ease: smoothEase }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
                01 // DIRECT CHANNELS
              </div>
              <h2
                className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-[-0.025em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {getInTouchHeading}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-sm">
                {getInTouchDescription}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {contactLinks.map(({ icon: Icon, label, href }, i) => (
                <motion.a
                  key={`${label}-${i}`}
                  href={href || `mailto:${siteConfig.contact.email}`}
                  initial={shouldAnimate ? { opacity: 0, x: -12 } : false}
                  animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.22 + i * 0.08,
                    ease: smoothEase,
                  }}
                  className="group flex items-center gap-3 w-fit text-sm text-zinc-700 hover:text-[#111111] transition-colors duration-200"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#fafafa] border border-zinc-200 group-hover:border-[#0a45ff]/40 group-hover:bg-[#0a45ff]/[0.06] flex items-center justify-center shrink-0 transition-all duration-200">
                    <Icon
                      className="w-4 h-4 text-zinc-500 group-hover:text-[#0176d3] transition-colors duration-200"
                      aria-hidden="true"
                    />
                  </div>
                  <span>{label}</span>
                </motion.a>
              ))}
            </div>

            {supportTopics.length > 0 && (
              <div className="pt-2 border-t border-zinc-200/80 flex flex-col gap-2.5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                  Quick enquiry topics
                </span>
                <div className="flex flex-wrap gap-2">
                  {supportTopics.map((item) => {
                    const isActive = formValues.productInterest === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleTopicPick(item)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer",
                          isActive
                            ? "border-[#0a45ff] bg-[#0a45ff]/[0.08] text-[#0176d3]"
                            : "border-zinc-200 bg-[#fafafa] text-zinc-700 hover:border-[#0a45ff]/40 hover:bg-[#0a45ff]/[0.04] hover:text-[#111111]",
                        )}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Interactive Wireframe Globe with bottom fade */}
            <div className="relative overflow-hidden h-60 sm:h-72 mt-1">
              <GlobeWireframe
                className="w-full aspect-square max-w-full absolute top-0 left-0"
                variant="wireframesolid"
                autoRotate
                autoRotateSpeed={0.42}
                strokeColor="#032d60"
                strokeWidth={0.75}
                graticuleColor="#0176d3"
                graticuleOpacity={0.14}
                sphereOutlineColor="#0176d3"
                sphereOutlineWidth={1.2}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-white via-white/70 to-transparent" />
            </div>
          </motion.div>

          {/* Right Column: Form Card */}
          <motion.div
            id={formSectionId}
            initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.85, delay: 0.25, ease: smoothEase }}
            className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 flex flex-col gap-5 shadow-[0_18px_40px_-24px_rgba(10,69,255,0.12)] hover:border-[#0a45ff]/30 transition-colors duration-300 scroll-mt-24"
          >
            <div>
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0176d3] mb-1.5">
                02 // REQUEST BRIEFING
              </div>
              <h2
                className="text-xl sm:text-2xl font-semibold text-[#111111] tracking-[-0.025em] mb-1"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {formTitle}
              </h2>
              <p className="text-sm text-zinc-600">{formDescription}</p>
            </div>

            <FormDots />

            {topic && (
              <div className="rounded-xl bg-[#0a45ff]/[0.06] border border-[#0a45ff]/20 px-4 py-3 text-sm text-[#032d60]">
                Selected topic:{" "}
                <span className="font-semibold text-[#111111]">{topic}</span>
              </div>
            )}

            {isSubmitted && (
              <div
                role="status"
                className="rounded-xl bg-[#0a45ff]/[0.06] border border-[#0a45ff]/30 p-4 text-sm text-[#032d60]"
              >
                Thank you! Your request has been submitted. A SIEME specialist
                will reach out shortly.
              </div>
            )}

            {resolvedErrorMessage && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-300 p-4 text-sm text-red-900"
              >
                {resolvedErrorMessage}
              </div>
            )}

            <form onSubmit={handleInternalSubmit} className="flex flex-col gap-4">
              {/* Hidden honeypot field for bot protection */}
              <input
                type="text"
                name="honeypot"
                value={formValues.honeypot}
                onChange={handleInternalChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              {/* Row 1: Full Name & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className={labelClass}>
                    Full Name <span className="text-[#0a45ff]">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formValues.name}
                    onChange={handleInternalChange}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="company" className={labelClass}>
                    Company
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    value={formValues.company}
                    onChange={handleInternalChange}
                    placeholder="Company or clinic name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Row 2: Work Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className={labelClass}>
                    Email Address <span className="text-[#0a45ff]">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formValues.email}
                    onChange={handleInternalChange}
                    placeholder="you@company.com"
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formValues.phone}
                    onChange={handleInternalChange}
                    placeholder="Your phone number"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Row 3: Product / Interest & Team Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="productInterest" className={labelClass}>
                    Product / Interest
                  </label>
                  <select
                    id="productInterest"
                    name="productInterest"
                    value={formValues.productInterest}
                    onChange={handleInternalChange}
                    className={inputClass}
                  >
                    <option value="">Select a product (optional)</option>
                    {!productOptions.includes(formValues.productInterest) &&
                      formValues.productInterest && (
                        <option value={formValues.productInterest}>
                          {formValues.productInterest}
                        </option>
                      )}
                    {productOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="teamSize" className={labelClass}>
                    Team Size
                  </label>
                  <select
                    id="teamSize"
                    name="teamSize"
                    value={formValues.teamSize}
                    onChange={handleInternalChange}
                    className={inputClass}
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
              <div className="flex flex-col gap-1.5">
                <label htmlFor="message" className={labelClass}>
                  Message <span className="text-[#0a45ff]">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  value={formValues.message}
                  onChange={handleInternalChange}
                  placeholder="Tell us about your workflow, goals, or questions..."
                  rows={4}
                  className={cn(inputClass, "py-3 resize-none")}
                />
              </div>

              {/* Consent & Turnstile */}
              <div className="space-y-2.5 pt-1">
                <label className="flex items-start gap-2.5 text-xs text-zinc-600 cursor-pointer">
                  <input
                    type="checkbox"
                    name="consentGiven"
                    required
                    checked={formValues.consentGiven}
                    onChange={handleInternalChange}
                    className="mt-0.5 rounded border-zinc-300 text-[#0a45ff] focus:ring-[#0a45ff]"
                  />
                  <span>
                    I agree to receive a response from SIEME regarding this
                    request.
                  </span>
                </label>

                {turnstileSlot}
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-fit h-11 px-7 rounded-full font-semibold text-sm bg-[#0a45ff] hover:bg-[#0035db] disabled:opacity-60 text-white shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-all duration-200 group cursor-pointer gap-2"
                >
                  <span>{isSubmitting ? submittingLabel : submitLabel}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
