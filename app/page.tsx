import { Landing } from "@/components/Landing";

export const metadata = {
  title: "LuClara | Search smarter, not harder",
  description:
    "For daters over 50: LuClara, your Big Sis for dating profiles, helps you spot the good ones you'd scroll past. Your first three are on the house.",
};

// The front door. Hero version C (leads with the feeling); version D lives at /half-blind.
export default function Home() {
  return <Landing variant="c" />;
}
