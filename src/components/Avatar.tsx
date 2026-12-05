"use client";

import { User } from "@/lib/types";

interface AvatarProps {
  user?: User;
  size?: "sm" | "md" | "lg";
  ring?: boolean;
}

export function Avatar({ user, size = "md", ring = false }: AvatarProps) {
  const dims =
    size === "sm"
      ? "h-7 w-7 text-xs"
      : size === "lg"
      ? "h-12 w-12 text-base"
      : "h-9 w-9 text-xs";

  return (
    <div
      className={`${dims} shrink-0 rounded-full flex items-center justify-center font-semibold tracking-tight select-none ${
        ring ? "ring-2 ring-[#4D6E55] ring-offset-2 ring-offset-[#FAF7F2]" : ""
      }`}
      style={{
        backgroundColor: user?.avatarBg ?? "#E8DFD2",
        color: user?.avatarText ?? "#4A433B",
      }}
      title={user?.name}
    >
      {user?.initials ?? "??"}
    </div>
  );
}
