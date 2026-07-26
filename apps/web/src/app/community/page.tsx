import { redirect } from "next/navigation";

import { ColorBlockHero } from "@/components/color-block-hero";
import { getServerSession } from "@/lib/get-session";

import { CommunityView } from "./community-view";

export default async function CommunityPage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div>
      <ColorBlockHero
        tone="pink"
        eyebrow="Fellowship Network"
        title="Community"
        description="See what fellow alumni have been up to. Alumni who did not consent to sharing their data are never shown here."
      />
      <div className="mx-auto max-w-4xl p-6">
        <CommunityView />
      </div>
    </div>
  );
}
