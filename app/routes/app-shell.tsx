import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useOutlet, useSearchParams } from "react-router";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import type { Route } from "./+types/app-shell";

import { AppTopBar } from "@/components/features/app-top-bar";
import { CommandMenu } from "@/components/features/command-menu";
import { QuickAddDialog, setBaseCurrencyHint } from "@/components/features/quick-add";
import { SettingsDialog } from "@/components/features/settings-dialog";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { apiPost } from "@/lib/api";
import { currentMonth } from "@/lib/dates";
import { getUserDTO, requireAuth } from "@/server/auth.service";
import { getBudgetTotals } from "@/server/budgets.service";
import type { UserDTO } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui";
import {
  Banknote,
  CalendarRange,
  LayoutDashboard,
  ListOrdered,
  ListTodo,
  PanelLeftClose,
  Repeat,
  Settings,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import type { TranslationKey } from "@/lib/i18n/core";

const SIDEBAR_KEY = "dot-sidebar-collapsed";

type NavItem = {
  to: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  end?: boolean;
};

type NavGroup = {
  labelKey: TranslationKey;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "nav.groupWorkspace",
    items: [
      { to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard, end: true },
      { to: "/transactions", labelKey: "nav.transactions", icon: ListOrdered },
      { to: "/planned", labelKey: "nav.planned", icon: ListTodo },
      { to: "/recurring", labelKey: "nav.recurring", icon: Repeat },
    ],
  },
  {
    labelKey: "nav.groupMoney",
    items: [
      { to: "/budgets", labelKey: "nav.budgets", icon: CalendarRange },
      { to: "/accounts", labelKey: "nav.accounts", icon: Wallet },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireAuth(request);
  const [userDTO, budgetTotals] = await Promise.all([
    getUserDTO(user),
    getBudgetTotals(user.id, currentMonth()),
  ]);
  return { user: userDTO, budgetTotals };
}

function SidebarBrand({ collapsed, onExpand }: { collapsed: boolean; onExpand: () => void }) {
  const { t } = useI18n();

  if (collapsed) {
    return (
      <div className="grid place-items-center border-b border-border/60 py-5">
        <button
          type="button"
          onClick={onExpand}
          className="grid size-11 place-items-center rounded-full bg-foreground text-background transition-transform hover:scale-[1.03]"
          aria-label={t("nav.expandSidebar")}
        >
          <Banknote className="size-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 border-b border-border/60 px-4 py-5">
      <div className="grid size-11 shrink-0 place-items-center rounded-full bg-foreground text-background">
        <Banknote className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xl font-semibold tracking-tight">
          dot<span className="text-muted-foreground">Expenses</span>
        </p>
        <p className="truncate text-xs text-muted-foreground">{t("nav.workspaceSubtitle")}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="size-8 text-muted-foreground"
        onClick={onExpand}
        aria-label={t("nav.collapseSidebar")}
      >
        <PanelLeftClose className="size-4" />
      </Button>
    </div>
  );
}

function SidebarNav({
  collapsed,
  onNavigate,
  scope,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  scope: string;
}) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  return (
    <nav className="grid gap-6 px-3 py-4" aria-label={t("nav.main")}>
      <LayoutGroup id={`sidebar-${scope}`}>
        {NAV_GROUPS.map((group) => (
          <div key={group.labelKey} className="grid gap-1">
            {!collapsed && (
              <p className="px-3 pb-1 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                {t(group.labelKey)}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const label = t(item.labelKey);
              const end = "end" in item ? item.end : undefined;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={end}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex h-10 items-center rounded-xl px-3 text-[14px] font-normal text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground",
                      isActive && "font-medium text-foreground",
                      collapsed && "justify-center px-0",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId={`sidebar-active-${scope}`}
                          className="absolute inset-0 rounded-xl bg-accent"
                          transition={
                            reduce
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 520, damping: 40, mass: 0.6 }
                          }
                          aria-hidden
                        />
                      )}
                      <span
                        className={cn(
                          "relative z-10 flex min-w-0 items-center gap-3",
                          collapsed && "justify-center",
                        )}
                      >
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            isActive ? "text-foreground" : "text-muted-foreground/80",
                          )}
                          strokeWidth={1.8}
                          aria-hidden
                        />
                        {!collapsed && <span className="truncate">{label}</span>}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </LayoutGroup>
    </nav>
  );
}

function SidebarPlanCard({
  collapsed,
  totals,
  currency,
}: {
  collapsed: boolean;
  totals: { budgetTotal: number; spentTotal: number };
  currency: string;
}) {
  const { t, fmtMoney } = useI18n();
  if (collapsed) return null;

  const pct =
    totals.budgetTotal > 0
      ? Math.min(100, Math.round((totals.spentTotal / totals.budgetTotal) * 100))
      : 0;

  return (
    <div className="px-3 pb-3">
      <Link
        to="/budgets"
        className="block w-full rounded-2xl bg-muted/65 p-4 transition-colors hover:bg-muted"
      >
        <div className="flex items-center justify-between gap-2 text-[13px] font-medium">
          <span>{t("sidebar.monthlyPlan")}</span>
          <span className="tabular-nums text-muted-foreground">
            {totals.budgetTotal > 0 ? `${pct}%` : "—"}
          </span>
        </div>
        <Progress value={pct} className="mt-3 h-1.5 [&>div]:bg-primary" />
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          {totals.budgetTotal > 0
            ? t("sidebar.planUsage", {
                spent: fmtMoney(totals.spentTotal, currency),
                total: fmtMoney(totals.budgetTotal, currency),
              })
            : t("sidebar.noPlan")}
        </p>
        <span className="mt-2 inline-flex text-[11px] font-medium text-foreground">
          {t("sidebar.viewBudgets")} →
        </span>
      </Link>
    </div>
  );
}

function SidebarFooter({
  collapsed,
  totals,
  currency,
  onNavigate,
}: {
  collapsed: boolean;
  totals: { budgetTotal: number; spentTotal: number };
  currency: string;
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  const { openSettings } = useUiStore();

  return (
    <div className="mt-auto border-t border-border/60 pt-2">
      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            openSettings();
          }}
          aria-label={t("nav.settings")}
          className={cn(
            "flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[14px] font-normal text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground",
            collapsed && "justify-center px-0",
          )}
        >
          <Settings className="size-4 shrink-0" strokeWidth={1.8} aria-hidden />
          {!collapsed && <span>{t("nav.settings")}</span>}
        </button>
      </div>
      <SidebarPlanCard collapsed={collapsed} totals={totals} currency={currency} />
    </div>
  );
}

export default function AppShell({ loaderData }: Route.ComponentProps) {
  const user: UserDTO = loaderData.user;
  const { budgetTotals } = loaderData;
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const outlet = useOutlet();
  const reduceMotion = useReducedMotion();
  const mainRef = useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { closeSettings } = useUiStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const handledSettingsRef = useRef<string | null>(null);

  setBaseCurrencyHint(user.currency);

  useEffect(() => {
    setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
  }, []);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  // `/settings` redirects here with ?settings; open the dialog and clean the URL.
  useEffect(() => {
    const flag = searchParams.get("settings");
    if (!flag) {
      handledSettingsRef.current = null;
      return;
    }
    if (handledSettingsRef.current === flag) return;
    handledSettingsRef.current = flag;
    useUiStore.getState().openSettings();
    if (flag === "linked") toast.success(t("settings.googleLinked"));
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams, t]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      localStorage.setItem(SIDEBAR_KEY, prev ? "0" : "1");
      return !prev;
    });
  }

  // "n" opens quick add (when not typing in an input)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "n") {
        e.preventDefault();
        useUiStore.getState().openQuickAdd();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  async function logout() {
    try {
      await apiPost("/api/auth/logout");
    } finally {
      closeSettings();
      navigate("/login", { replace: true });
    }
  }

  const activeItem = NAV_ITEMS.find((item) =>
    item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to),
  );
  const currentLabel = activeItem ? t(activeItem.labelKey) : t("nav.dashboard");

  return (
    <TooltipProvider delayDuration={200}>
      <div className="h-svh overflow-hidden bg-background">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border/70 bg-card transition-[width] duration-200 md:flex",
            collapsed ? "w-20" : "w-[300px]",
          )}
        >
          <SidebarBrand collapsed={collapsed} onExpand={toggleCollapsed} />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SidebarNav collapsed={collapsed} scope="desktop" />
          </div>
          <SidebarFooter
            collapsed={collapsed}
            totals={budgetTotals}
            currency={user.currency}
          />
        </aside>

        {/* Mobile navigation */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="flex w-[300px] flex-col border-r p-0">
            <SheetTitle className="sr-only">{t("nav.navigation")}</SheetTitle>
            <SidebarBrand collapsed={false} onExpand={() => setMobileOpen(false)} />
            <div className="flex-1 overflow-y-auto">
              <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} scope="mobile" />
            </div>
            <SidebarFooter
              collapsed={false}
              totals={budgetTotals}
              currency={user.currency}
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        {/* Main column */}
        <div
          className={cn(
            "flex h-svh min-h-0 flex-col overflow-hidden transition-[padding] duration-200",
            collapsed ? "md:pl-20" : "md:pl-[300px]",
          )}
        >
          <AppTopBar
            user={user}
            currentLabel={currentLabel}
            onMenu={() => setMobileOpen(true)}
            onSignOut={logout}
          />
          <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto w-full max-w-[1500px] px-4 pb-12 md:px-8">
              <motion.div
                key={location.pathname}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {outlet}
              </motion.div>
            </div>
          </main>
        </div>

        <CommandMenu />
        <QuickAddDialog />
        <SettingsDialog user={user} />
      </div>
    </TooltipProvider>
  );
}
