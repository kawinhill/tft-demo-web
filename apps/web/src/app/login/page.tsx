import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/get-session";

import { LoginForms } from "./login-forms";

export default async function LoginPage() {
  const session = await getServerSession();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] items-center justify-center bg-gradient-to-b from-secondary/15 via-transparent to-primary/10 px-4 py-10">
      <LoginForms />
    </div>
  );
}
