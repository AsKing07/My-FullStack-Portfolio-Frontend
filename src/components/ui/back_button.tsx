"use client";

import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button_component";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface BackButtonProps {
  label: string;
  variant?: "default" | "outline" | "ghost" | "link" | "destructive" | "secondary" | "tinted" | "inverse";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function BackButton({ label, variant = "ghost", size = "sm", className }: BackButtonProps) {
  const router = useRouter();

  return (
    <Button onClick={() => router.back()} variant={variant} size={size} className={cn("-ml-2 text-primary hover:bg-primary/[0.08]", className)}>
      <ArrowLeft aria-hidden="true" />
      {label}
    </Button>
  );
}
