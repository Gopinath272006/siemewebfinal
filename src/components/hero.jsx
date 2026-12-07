import { FlooLandingScroll } from "@/components/ui/floo-landing-scroll";

export default function Hero() {
  return (
    <FlooLandingScroll
      scrollMode="window"
      showInternalNav={false}
      headerOffset={64}
    />
  );
}
