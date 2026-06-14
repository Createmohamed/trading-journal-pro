import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { AppearanceSettings } from "@/components/settings/appearance";
import { BackupManager } from "@/components/settings/backup-manager";
import { ExportButtons } from "@/components/export-buttons";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your preferences, data and account."
      />

      <AppearanceSettings />

      <Card className="glass">
        <CardHeader>
          <CardTitle>Export Data</CardTitle>
          <CardDescription>
            Download your trade history and analytics as Excel or PDF.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <ExportButtons />
        </CardContent>
      </Card>

      <BackupManager />

      <Card className="glass">
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            Update your profile details and password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link href="/profile">Manage account settings</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
