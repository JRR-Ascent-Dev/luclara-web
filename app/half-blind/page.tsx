import { Landing } from "@/components/Landing";

export const metadata = {
  title: "LuClara | Stop searching half-blind",
  description:
    "For daters over 50: the most important search of your life. LuClara helps you spot the good ones hiding in plain sight.",
};

// Hero version D (leads with the stakes), for the A/B test against the home page.
export default function HalfBlind() {
  return <Landing variant="d" />;
}
