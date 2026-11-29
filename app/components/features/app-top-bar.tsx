import { ChevronRight, LogOut, Menu, MoreHorizontal, Plus, Search, Settings } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { useI18n } from "@/components/i18n-provider";
import { ThemeToggle } from "@/components/features/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserDTO } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AppTopBar({
  user,
  currentLabel,
  onMenu,
  onSignOut,
  className,
}: {
  user: UserDTO;
  currentLabel: string;
  onMenu: () => void;
  onSignOut: () => void;
  className?: string;
}) {
  const { t } = useI18n();
  const { openQuickAdd, openSettings, setCommandOpen } = useUiStore();
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn("sticky top-0 z-20 bg-background/80 backdrop-blur-md", className)}>
      <div className="mx-auto flex w-full max-w-[1500px] items-center gap-2 px-4 py-4 md:px-8">
        <Button
          variant="outline"
          size="icon"
          className="md:hidden"
          onClick={onMenu}
          aria-label={t("nav.openMenu")}
        >
          <Menu className="size-4" />
        </Button>

        <div className="flex min-w-0 items-center gap-2 rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-sm shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:px-4 sm:py-2">
          <span className="hidden text-muted-foreground sm:inline">{t("nav.workspace")}</span>
          <ChevronRight className="hidden size-3.5 text-muted-foreground/60 sm:inline" aria-hidden />
          <motion.span
            key={currentLabel}
            initial={reduceMotion ? false : { opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="truncate font-medium"
          >
            {currentLabel}
          </motion.span>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="hidden text-muted-foreground sm:inline-flex"
            onClick={() => setCommandOpen(true)}
            aria-label={t("nav.search")}
          >
            <Search className="size-4" />
          </Button>

          <Button
            size="sm"
            className="hidden gap-2 sm:inline-flex"
            onClick={() => openQuickAdd()}
          >
            <Plus className="size-4" aria-hidden />
            {t("nav.add")}
          </Button>
          <Button
            size="icon"
            className="sm:hidden"
            onClick={() => openQuickAdd()}
            aria-label={t("nav.quickAdd")}
          >
            <Plus className="size-4" />
          </Button>

          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={t("nav.accountMenu")}
                className="flex items-center gap-2 rounded-full p-1 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <Avatar className="size-9">
                  <AvatarFallback className="text-xs">{initials(user.name) || "?"}</AvatarFallback>
                </Avatar>
                <span className="hidden max-w-36 min-w-0 lg:block">
                  <span className="block truncate text-sm font-medium">{user.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
                </span>
                <MoreHorizontal className="hidden size-4 shrink-0 text-muted-foreground lg:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="truncate text-sm font-medium">{user.name}</div>
                <div className="truncate text-xs font-normal text-muted-foreground">{user.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => openSettings()}>
                <Settings className="size-4" aria-hidden /> {t("nav.settings")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onSignOut} variant="destructive">
                <LogOut className="size-4" aria-hidden /> {t("nav.signOut")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
