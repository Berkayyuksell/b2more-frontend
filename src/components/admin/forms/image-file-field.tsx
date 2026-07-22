"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getImageUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ImageFileFieldProps {
  label: string;
  hint?: string;
  currentUrl?: string;
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  previewClassName?: string;
}

export function ImageFileField({
  label,
  hint,
  currentUrl,
  file,
  onChange,
  accept = "image/png,image/jpeg,image/jpg",
  previewClassName,
}: ImageFileFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setLocalPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setLocalPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const previewSrc = localPreview || (currentUrl ? getImageUrl(currentUrl) : null);

  const pickFile = (next: File | null) => {
    onChange(next);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFiles = (files: FileList | null) => {
    const next = files?.[0];
    if (next) pickFile(next);
  };

  return (
    <div className="space-y-2">
      <div>
        <Label htmlFor={inputId} className="text-sm font-medium">
          {label}
        </Label>
        {hint && <p className="text-xs text-muted mt-0.5">{hint}</p>}
      </div>

      <div
        className={cn(
          "relative rounded-xl border-2 border-dashed bg-surface/40 p-4 transition-colors",
          dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/40",
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className={cn(
              "flex h-24 min-w-[7rem] items-center justify-center rounded-lg border border-border bg-white overflow-hidden",
              previewClassName,
            )}
          >
            {previewSrc ? (
              <Image
                src={previewSrc}
                alt={label}
                width={160}
                height={96}
                className="max-h-24 w-auto max-w-full object-contain p-2"
                unoptimized
              />
            ) : (
              <ImagePlus className="h-8 w-8 text-muted/60" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            {file ? (
              <div className="flex items-start gap-2 rounded-lg border border-border bg-white px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  type="button"
                  onClick={() => pickFile(null)}
                  className="shrink-0 rounded-md p-1 text-muted hover:bg-surface hover:text-danger"
                  aria-label="Seçimi kaldır"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <p className="text-sm text-muted">
                PNG veya JPG yükleyin. Sürükleyip bırakabilir veya dosya seçebilirsiniz.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
                <Upload className="h-4 w-4 mr-1.5" />
                Dosya Seç
              </Button>
              {file && (
                <Button type="button" size="sm" variant="ghost" onClick={() => pickFile(null)}>
                  Temizle
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
