import { redirect } from "next/navigation";

import { ColorBlockHero } from "@/components/color-block-hero";
import { getServerSession } from "@/lib/get-session";

import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div>
      <ColorBlockHero
        tone="purple"
        eyebrow="Alumni Survey"
        title="Profile & Progress"
        description="Share what you've been up to since the Fellowship. Some questions only appear based on how you answer earlier ones."
      />
      <div className="mx-auto max-w-2xl p-6">
        <ProfileForm />
      </div>
    </div>
  );
}
