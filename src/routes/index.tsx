import { Wizard } from "@/components/cas/Wizard";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Wizard />;
}
