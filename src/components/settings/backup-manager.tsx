"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Database,
  Download,
  HardDriveDownload,
  Loader2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const AUTO_KEY = "tj_auto_backup_enabled";
const LOCAL_KEY = "tj_local_backup";

export function BackupManager() {
  const router = useRouter();
  const [downloading, setDownloading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [autoBackup, setAutoBackup] = useState(false);
  const [lastLocal, setLastLocal] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAutoBackup(localStorage.getItem(AUTO_KEY) === "true");
    const stored = localStorage.getItem(LOCAL_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setLastLocal(parsed.exportedAt ?? null);
      } catch {
        // ignore
      }
    }
  }, []);

  async function fetchBackup() {
    const res = await fetch("/api/backup");
    if (!res.ok) throw new Error("Failed to fetch backup");
    return res.json();
  }

  async function downloadBackup() {
    setDownloading(true);
    try {
      const data = await fetchBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = `trading-journal-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(href);
      toast.success("Backup downloaded");
    } catch {
      toast.error("Backup failed");
    } finally {
      setDownloading(false);
    }
  }

  async function saveLocalBackup() {
    try {
      const data = await fetchBackup();
      localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
      setLastLocal(data.exportedAt ?? new Date().toISOString());
      toast.success("Saved to local storage");
    } catch {
      toast.error("Local backup failed");
    }
  }

  function toggleAuto(value: boolean) {
    setAutoBackup(value);
    localStorage.setItem(AUTO_KEY, String(value));
    if (value) {
      void saveLocalBackup();
      toast.success("Auto backup enabled");
    } else {
      toast.message("Auto backup disabled");
    }
  }

  async function onRestoreFile(file: File, mode: "merge" | "replace") {
    setRestoring(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const trades = json.trades ?? json;
      const res = await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trades, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Restore failed");
        return;
      }
      toast.success(`Restored ${data.restored} trades`);
      router.refresh();
    } catch {
      toast.error("Invalid backup file");
    } finally {
      setRestoring(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" /> Backup &amp; Restore
        </CardTitle>
        <CardDescription>
          Export, download and restore your trading data as JSON.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <Button onClick={downloadBackup} disabled={downloading}>
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download JSON Backup
          </Button>
          <Button variant="outline" onClick={saveLocalBackup}>
            <HardDriveDownload className="h-4 w-4" /> Save to Local Storage
          </Button>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border p-4">
          <div>
            <Label>Auto Backup</Label>
            <p className="text-xs text-muted-foreground">
              Automatically save a copy to local storage.
              {lastLocal &&
                ` Last local backup: ${new Date(lastLocal).toLocaleString()}`}
            </p>
          </div>
          <Switch checked={autoBackup} onCheckedChange={toggleAuto} />
        </div>

        <div className="space-y-2 rounded-lg border border-border p-4">
          <Label>Restore from JSON</Label>
          <p className="text-xs text-muted-foreground">
            Upload a backup file to restore trades. &quot;Merge&quot; adds to
            existing data, &quot;Replace&quot; overwrites everything.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const mode = confirm(
                  "Press OK to REPLACE all existing trades, or Cancel to MERGE with existing trades.",
                )
                  ? "replace"
                  : "merge";
                void onRestoreFile(file, mode);
              }
            }}
          />
          <Button
            variant="outline"
            onClick={() => fileRef.current?.click()}
            disabled={restoring}
          >
            {restoring ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Restore Backup
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
