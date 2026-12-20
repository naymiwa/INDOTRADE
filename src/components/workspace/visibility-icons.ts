import { Globe2, Lock, UsersRound } from "lucide-react";

/** Shared by server and client components (kept out of "use client" files on purpose). */
export const VISIBILITY_ICONS = { PUBLIC: Globe2, BUYERS: UsersRound, PRIVATE: Lock } as const;
