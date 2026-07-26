import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@tft-demo-web/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@tft-demo-web/ui/components/dropdown-menu";
import { Skeleton } from "@tft-demo-web/ui/components/skeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { sessionQueryKey, signOut, useSession } from "@/lib/auth-client";

export default function UserMenu() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, isPending } = useSession();

  if (isPending) {
    return <Skeleton className="h-9 w-24" />;
  }

  if (!session) {
    return (
      <Link href="/login">
        <Button variant="outline">Sign In</Button>
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        {session.user.name}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-56 bg-card">
        <DropdownMenuGroup>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="min-w-0">
            <span className="truncate" title={session.user.email}>
              {session.user.email}
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={async () => {
              await signOut();
              await queryClient.invalidateQueries({ queryKey: sessionQueryKey });
              router.push("/");
            }}
          >
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
