"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

async function downloadFile(url: string, fallbackName: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Export failed");
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition");
  const match = disposition?.match(/filename="(.+?)"/);
  const filename = match?.[1] ?? fallbackName;

  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}

export function ExportButtons() {
  const [busy, setBusy] = useState<string | null>(null);

  async function handle(type: "excel" | "pdf") {
    setBusy(type);
    try {
      await downloadFile(
        `/api/export/${type}`,
        `trading-journal.${type === "excel" ? "xlsx" : "pdf"}`,
      );
      toast.success(`${type.toUpperCase()} exported`);
    } catch {
      toast.error("Export failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => handle("excel")}
        disabled={busy !== null}
      >
        {busy === "excel" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileSpreadsheet className="h-4 w-4" />
        )}
        Excel
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => handle("pdf")}
        disabled={busy !== null}
      >
        {busy === "pdf" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        PDF
      </Button>
    </>
  );
}
