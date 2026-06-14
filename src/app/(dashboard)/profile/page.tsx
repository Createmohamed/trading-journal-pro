import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { ProfileForm, PasswordForm } from "@/components/profile/profile-forms";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  const profile = await prisma.user.findUnique({
    where: { id: user!.id },
    select: {
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { trades: true } },
    },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your account information."
      />

      <Card className="glass">
        <CardHeader>
          <CardTitle>Account Overview</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-6">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-primary/15 text-xl font-semibold text-primary">
              {initials(profile?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-lg font-semibold">{profile?.name}</p>
            <p className="text-sm text-muted-foreground">{profile?.email}</p>
            <p className="text-xs text-muted-foreground">
              {profile?._count.trades ?? 0} trades logged · Joined{" "}
              {profile ? formatDate(profile.createdAt) : "—"}
            </p>
          </div>
        </CardContent>
      </Card>

      <ProfileForm
        defaultValues={{
          name: profile?.name ?? "",
          email: profile?.email ?? "",
        }}
      />

      <PasswordForm />
    </div>
  );
}
