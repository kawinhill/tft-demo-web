import { redirect } from "next/navigation";

import { ColorBlockHero } from "@/components/color-block-hero";
import { getServerSession } from "@/lib/get-session";

import Dashboard from "./dashboard";

export default async function DashboardPage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div>
      <ColorBlockHero
        tone="maroon"
        eyebrow="Welcome back"
        title={session.user.name}
        description="Here's where things stand with your alumni profile."
      />
      <Dashboard session={session} />
    </div>
  );
}
