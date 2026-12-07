import FeatureSections from "@/components/ui/feature-sections";

/**
 * Editable brand showcase statements preserved for module compatibility.
 */
export const brandStatements = [
  {
    id: "vision",
    shortLabel: "Vision",
    eyebrow: "OUR VISION",
    headline: "Premium Without Pretension.",
    supporting:
      "To become the world's most admired intelligent luxury technology brand, making exceptional innovation accessible to every individual while redefining what affordable premium truly means.",
  },
  {
    id: "promise",
    shortLabel: "Promise",
    eyebrow: "OUR PROMISE",
    headline: "Innovation Without Complexity.",
    supporting:
      "To transform innovation into emotion, turn precision into performance, and elevate the everyday into the extraordinary.",
  },
  {
    id: "standard",
    shortLabel: "Standard",
    eyebrow: "THE SIEME STANDARD",
    headline: "Luxury Without Limits.",
    supporting:
      "From immersive automotive experiences to intelligent lifestyle solutions, SIEME seamlessly blends cutting-edge innovation with timeless design, creating products that feel luxurious, perform flawlessly, and endure beautifully.",
  },
];

export default function BrandShowcase() {
  return <FeatureSections id="brand-showcase" />;
}
