import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import {
  Banknote,
  CalendarClock,
  CalendarRange,
  ChevronRight,
  LayoutDashboard,
  ListOrdered,
  ListTodo,
  LogOut,
  MoreHorizontal,
  Plus,
  Settings,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Window } from "@wailsio/runtime";

import { I18nProvider, useI18n } from "@/components/i18n-provider";
import { ThemeToggle } from "@/components/features/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProgressBar } from "./components/progress-bar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { currentMonth } from "@/lib/dates";
import { toLocale, type TranslationKey } from "@/lib/i18n/core";
import { cn } from "@/lib/utils";

import { backend } from "./backend";
import { TitleBar } from "./titlebar";
import { TransactionDialog } from "./components/transaction-dialog";
import { DashboardPage } from "./pages/dashboard";
import { TransactionsPage } from "./pages/transactions";
import { AccountsPage } from "./pages/accounts";
import { PlannedPage } from "./pages/planned";
import { RecurringPage } from "./pages/recurring";
import { BudgetsPage } from "./pages/budgets";
import { SettingsDialog } from "./pages/settings";
import type { Bootstrap } from "./types";

type Page = "dashboard" | "transactions" | "planned" | "recurring" | "budgets" | "accounts";

type NavItem = { id: Page; icon: LucideIcon; key: TranslationKey };
type NavGroup = { labelKey: TranslationKey; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "nav.groupWorkspace",
    items: [
      { id: "dashboard", icon: LayoutDashboard, key: "nav.dashboard" },
      { id: "transactions", icon: ListOrdered, key: "nav.transactions" },
      { id: "planned", icon: ListTodo, key: "nav.planned" },
      { id: "recurring", icon: CalendarClock, key: "nav.recurring" },
    ],
  },
  {
    labelKey: "nav.groupMoney",
    items: [
      { id: "budgets", icon: CalendarRange, key: "nav.budgets" },
      { id: "accounts", icon: Wallet, key: "nav.accounts" },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export function App() {
  const [boot, setBoot] = useState<Bootstrap | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    backend
      .Bootstrap()
      .then(setBoot)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  if (error) {
    return (
      <div className="flex h-svh flex-col overflow-hidden bg-background">
        <TitleBar />
        <div className="grid flex-1 place-items-center p-8 text-center">
          <div>
            <p className="text-lg font-semibold">Could not open the local database</p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!boot) {
    return (
      <div className="flex h-svh flex-col overflow-hidden bg-background">
        <TitleBar />
        <div className="grid flex-1 place-items-center text-sm text-muted-foreground">
          Loading…
        </div>
      </div>
    );
  }

  return (
    <I18nProvider locale={toLocale(boot.profile.locale)}>
      <TooltipProvider delayDuration={200}>
        <DesktopApp initialBoot={boot} />
        <Toaster />
      </TooltipProvider>
    </I18nProvider>
  );
}

function DesktopApp({ initialBoot }: { initialBoot: Bootstrap }) {
  const [boot, setBoot] = useState(initialBoot);
  const [page, setPage] = useState<Page>("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [budgetTotals, setBudgetTotals] = useState({ total: 0, spent: 0 });
  const { t, fmtMoney } = useI18n();
  const reduceMotion = useReducedMotion();
  const mainRef = useRef<HTMLElement>(null);

  async function refresh() {
    try {
      setBoot(await backend.Bootstrap());
      setRefreshKey((value) => value + 1);
    } catch {
      setRefreshKey((value) => value + 1);
    }
  }

  useEffect(() => {
    let cancelled = false;
    backend
      .ListBudgets(currentMonth())
      .then((items) => {
        if (cancelled) return;
        setBudgetTotals({
          total: items.reduce((sum, item) => sum + item.allowance, 0),
          spent: items.reduce((sum, item) => sum + item.spent, 0),
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [page]);

  const currentItem = NAV_ITEMS.find((item) => item.id === page);
  const currentLabel = currentItem ? t(currentItem.key) : t("nav.dashboard");
  const planPct =
    budgetTotals.total > 0
      ? Math.min(100, Math.round((budgetTotals.spent / budgetTotals.total) * 100))
      : 0;

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
      <TitleBar />
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[300px] shrink-0 flex-col border-r border-border/70 bg-card">
          <div className="flex items-center gap-3 border-b border-border/60 px-4 py-5">
            <div className="grid size-11 shrink-0 place-items-center rounded-full bg-foreground text-background">
              <Banknote className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xl font-semibold tracking-tight">
                dot<span className="text-muted-foreground">Expenses</span>
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {t("nav.workspaceSubtitle")}
              </p>
            </div>
          </div>

          <nav className="grid gap-6 px-3 py-4" aria-label={t("nav.main")}>
            <LayoutGroup id="desktop-sidebar">
              {NAV_GROUPS.map((group) => (
                <div key={group.labelKey} className="grid gap-1">
                  <p className="px-3 pb-1 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {t(group.labelKey)}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = page === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPage(item.id)}
                        className={cn(
                          "relative flex h-12 items-center rounded-xl px-3 text-left text-[15px] font-normal text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground",
                          active && "font-medium text-foreground",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="desktop-sidebar-active"
                            className="absolute inset-0 rounded-xl bg-accent"
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 520, damping: 40, mass: 0.6 }
                            }
                            aria-hidden
                          />
                        )}
                        <span className="relative z-10 flex min-w-0 items-center gap-3">
                          <Icon
                            className={cn(
                              "size-[18px] shrink-0",
                              active ? "text-foreground" : "text-muted-foreground/80",
                            )}
                            strokeWidth={1.8}
                          />
                          <span className="truncate">{t(item.key)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </LayoutGroup>
          </nav>

          <div className="mt-auto border-t border-border/60 pt-2">
            <div className="px-3 pb-2">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="flex h-12 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-normal text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground"
              >
                <Settings className="size-[18px] shrink-0" strokeWidth={1.8} />
                <span>{t("nav.settings")}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPage("budgets")}
              className="mx-3 mb-3 block rounded-2xl bg-muted/65 p-4 text-left transition-colors hover:bg-muted"
            >
              <div className="flex items-center justify-between gap-2 text-[13px] font-medium">
                <span>{t("sidebar.monthlyPlan")}</span>
                <span className="tabular-nums text-muted-foreground">
                  {budgetTotals.total > 0 ? `${planPct}%` : "—"}
                </span>
              </div>
              <ProgressBar value={planPct} className="mt-3 h-1.5" />
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                {budgetTotals.total > 0
                  ? t("sidebar.planUsage", {
                      spent: fmtMoney(budgetTotals.spent, boot.profile.currency),
                      total: fmtMoney(budgetTotals.total, boot.profile.currency),
                    })
                  : t("sidebar.noPlan")}
              </p>
              <span className="mt-2 inline-flex text-[11px] font-medium text-foreground">
                {t("sidebar.viewBudgets")} →
              </span>
            </button>
          </div>
        </aside>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 md:px-8">
            <div className="flex min-w-0 items-center gap-2 rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-sm shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:px-4 sm:py-2">
              <span className="hidden text-muted-foreground sm:inline">{t("nav.workspace")}</span>
              <ChevronRight className="hidden size-3.5 text-muted-foreground/60 sm:inline" />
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
                size="sm"
                className="hidden gap-2 sm:inline-flex"
                onClick={() => setTransactionOpen(true)}
              >
                <Plus className="size-4" aria-hidden />
                {t("nav.add")}
              </Button>
              <Button
                size="icon"
                className="sm:hidden"
                onClick={() => setTransactionOpen(true)}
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
                    <span className="grid size-9 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {(boot.profile.name || "?").slice(0, 1).toUpperCase()}
                    </span>
                    <span className="hidden max-w-36 min-w-0 lg:block">
                      <span className="block truncate text-sm font-medium">
                        {boot.profile.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {boot.profile.email || t("nav.accountMenu")}
                      </span>
                    </span>
                    <MoreHorizontal className="hidden size-4 shrink-0 text-muted-foreground lg:block" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="bottom" align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="truncate text-sm font-medium">{boot.profile.name}</div>
                    <div className="truncate text-xs font-normal text-muted-foreground">
                      {boot.profile.email || t("nav.accountMenu")}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
                    <Settings className="size-4" aria-hidden /> {t("nav.settings")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onSelect={() => void Window.Close()}>
                    <LogOut className="size-4" aria-hidden /> {t("nav.quit")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto w-full max-w-[1500px] px-5 pb-10 md:px-8">
              <motion.div
                key={page}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {page === "dashboard" && <DashboardPage boot={boot} refreshKey={refreshKey} />}
                {page === "transactions" && (
                  <TransactionsPage boot={boot} refreshKey={refreshKey} />
                )}
                {page === "planned" && (
                  <PlannedPage boot={boot} refreshKey={refreshKey} onChanged={refresh} />
                )}
                {page === "recurring" && (
                  <RecurringPage boot={boot} refreshKey={refreshKey} onChanged={refresh} />
                )}
                {page === "budgets" && (
                  <BudgetsPage boot={boot} refreshKey={refreshKey} onChanged={refresh} />
                )}
                {page === "accounts" && (
                  <AccountsPage boot={boot} refreshKey={refreshKey} onChanged={refresh} />
                )}
              </motion.div>
            </div>
          </main>
        </div>
      </div>

      <TransactionDialog
        boot={boot}
        open={transactionOpen}
        onOpenChange={setTransactionOpen}
        onSaved={refresh}
      />

      <SettingsDialog
        boot={boot}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        onChanged={refresh}
      />
    </div>
  );
}
