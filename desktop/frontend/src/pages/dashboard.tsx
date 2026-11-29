import { useEffect, useState } from "react";
import { CalendarClock, PiggyBank, Scale } from "lucide-react";
import { toast } from "sonner";

import { useI18n } from "@/components/i18n-provider";
import { MonthNav } from "@/components/features/month-nav";
import { PageHeader } from "@/components/features/page-header";
import { currentMonth } from "@/lib/dates";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressBar } from "../components/progress-bar";
import { backend } from "../backend";
import type { Bootstrap, DashboardSummary } from "../types";

export function DashboardPage({
  boot,
  refreshKey,
}: {
  boot: Bootstrap;
  refreshKey: number;
}) {
  const { t, fmtMoney, fmtPercent, fmtDate } = useI18n();
  const [month, setMonth] = useState(currentMonth);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    let cancelled = false;
    backend
      .GetDashboard(month)
      .then((data) => !cancelled && setSummary(data))
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : t("common.failed")),
      );
    return () => {
      cancelled = true;
    };
  }, [month, refreshKey, t]);

  const currency = boot.profile.currency;
  const firstName = boot.profile.name.split(/\s+/)[0] || boot.profile.name;
  const next = summary?.upcoming[0];
  const prevNet = summary ? summary.prevTotals.income - summary.prevTotals.expense : 0;
  const delta = summary && prevNet ? summary.totals.net - prevNet : null;
  const budgetTotal = summary?.budgets.reduce((sum, b) => sum + b.allowance, 0) ?? 0;
  const budgetSpent = summary?.budgets.reduce((sum, b) => sum + b.spent, 0) ?? 0;
  const budgetPct = budgetTotal > 0 ? Math.min(100, (budgetSpent / budgetTotal) * 100) : 0;

  return (
    <div className="grid gap-6 pt-2">
      <PageHeader
        title={t("dashboard.greeting", { name: firstName })}
        description={
          <>
            {t("dashboard.greetingSubtitle")}
            <span className="text-muted-foreground/70">
              {" · "}
              {t("dashboard.amountsIn", { currency })}
            </span>
          </>
        }
        actions={<MonthNav month={month} onChange={setMonth} />}
      />

      {summary && (
        <>
          <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
            <Card>
              <CardContent className="flex h-full min-h-[340px] flex-col gap-4 p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-muted text-muted-foreground">
                    <Scale className="size-4" strokeWidth={1.8} />
                  </span>
                  <span className="text-[15px] font-medium text-muted-foreground">{t("widgets.name.net")}</span>
                </div>

                {next && (
                  <div className="flex items-center gap-3 rounded-2xl bg-muted/55 px-4 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-card text-muted-foreground">
                      <CalendarClock className="size-4" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        {t("dashboard.nextScheduled")}
                      </p>
                      <p className="truncate text-sm font-medium">
                        {next.label} <span className="text-expense">· {fmtDate(next.date)}</span>
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {fmtMoney(next.amount, next.currency)}
                    </span>
                  </div>
                )}

                <div>
                  <p className="text-sm text-muted-foreground">{t("widgets.netThisMonth")}</p>
                  <p
                    className={`mt-1 truncate text-[2.5rem] leading-none font-semibold tracking-[-0.045em] tabular-nums ${
                      summary.totals.net >= 0 ? "text-foreground" : "text-expense"
                    }`}
                  >
                    {fmtMoney(summary.totals.net, currency)}
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                    {delta != null
                      ? t("widgets.vsLastMonth", { amount: fmtMoney(delta, currency, true) })
                      : t("widgets.noDataLastMonth")}
                  </p>
                </div>

                {budgetTotal > 0 && (
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-muted-foreground">{t("sidebar.monthlyPlan")}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {t("sidebar.planUsage", {
                          spent: fmtMoney(budgetSpent, currency),
                          total: fmtMoney(budgetTotal, currency),
                        })}
                      </span>
                    </div>
                    <ProgressBar value={budgetPct} className="h-1.5" />
                  </div>
                )}

                <div className="mt-auto grid grid-cols-3 gap-2 border-t border-border/70 pt-4">
                  <Breakdown
                    label={t("widgets.income")}
                    value={fmtMoney(summary.totals.income, currency)}
                    dot="bg-chart-1"
                  />
                  <Breakdown
                    label={t("widgets.expenses")}
                    value={fmtMoney(summary.totals.expense, currency)}
                    dot="bg-chart-2"
                  />
                  <Breakdown
                    label={t("widgets.net")}
                    value={fmtMoney(summary.totals.net, currency)}
                    dot="bg-muted-foreground"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex h-full min-h-[340px] flex-col gap-4 p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-muted text-muted-foreground">
                    <PiggyBank className="size-4" strokeWidth={1.8} />
                  </span>
                  <span className="text-[15px] font-medium text-muted-foreground">{t("widgets.name.savingsRate")}</span>
                </div>
                <div>
                  <p className="text-5xl font-semibold tracking-[-0.05em] tabular-nums">
                    {summary.totals.income > 0
                      ? fmtPercent(summary.totals.savingsRate * 100)
                      : "—"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{t("widgets.ofIncomeKept")}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">{t("widgets.name.accounts")}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">
                      {summary.accounts.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{t("widgets.name.upcoming")}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">
                      {summary.upcoming.length}
                    </p>
                  </div>
                </div>
                {next && (
                  <div className="mt-auto rounded-2xl bg-muted/55 px-3 py-2.5">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      {t("dashboard.nextScheduled")}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium">
                      {next.label} · {fmtDate(next.date)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardContent className="p-4">
                <h2 className="mb-4 text-[15px] font-medium text-muted-foreground">{t("widgets.name.cashflow")}</h2>
                <CashFlow summary={summary} />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <h2 className="mb-4 text-[15px] font-medium text-muted-foreground">{t("widgets.name.categories")}</h2>
                <ul className="grid gap-2 text-xs">
                  {summary.categories.slice(0, 6).map((category) => (
                    <li key={category.categoryId || "none"} className="flex items-center gap-2">
                      <span
                        className="size-2 rounded-full"
                        style={{ background: category.color || "var(--muted-foreground)" }}
                      />
                      <span className="min-w-0 flex-1 truncate">{category.name}</span>
                      <span className="tabular-nums">{fmtMoney(category.amount, currency)}</span>
                      <span className="w-9 text-right tabular-nums text-muted-foreground">
                        {fmtPercent(category.share * 100)}
                      </span>
                    </li>
                  ))}
                  {summary.categories.length === 0 && (
                    <li className="text-muted-foreground">{t("widgets.emptyCategories")}</li>
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardContent className="p-4">
                <h2 className="mb-3 text-[15px] font-medium text-muted-foreground">{t("widgets.name.recent")}</h2>
                <ul className="grid gap-1">
                  {summary.recent.map((tx) => (
                    <li key={tx.id} className="flex items-center gap-2 rounded-md px-1 py-1.5 text-sm">
                      <span className="w-16 shrink-0 text-xs text-muted-foreground">
                        {tx.date.slice(5)}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {tx.merchantName || tx.categoryName || tx.notes || t("tx.fallback")}
                      </span>
                      <span
                        className={`tabular-nums ${
                          tx.type === "income" ? "text-income" : "text-expense"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "−"}
                        {fmtMoney(tx.amountBase, currency)}
                      </span>
                    </li>
                  ))}
                  {summary.recent.length === 0 && (
                    <li className="text-sm text-muted-foreground">{t("widgets.emptyRecent")}</li>
                  )}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <h2 className="mb-3 text-[15px] font-medium text-muted-foreground">{t("widgets.name.accounts")}</h2>
                <ul className="grid gap-2">
                  {summary.accounts.map((account) => (
                    <li key={account.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate">{account.name}</span>
                      <span className="font-medium tabular-nums">
                        {fmtMoney(account.balance, currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function Breakdown({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className={`size-1.5 rounded-full ${dot}`} />
        {label}
      </p>
      <p className="mt-1 truncate text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function CashFlow({ summary }: { summary: DashboardSummary }) {
  const { fmtMoney } = useI18n();
  const max = Math.max(
    1,
    ...summary.cashFlow.flatMap((point) => [point.income, point.expense]),
  );
  return (
    <div className="flex h-52 items-end gap-4">
      {summary.cashFlow.map((point) => (
        <div key={point.month} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1">
          <div className="flex h-full items-end justify-center gap-1">
            <div
              className="w-2.5 rounded-t bg-muted-foreground/25"
              style={{ height: point.income > 0 ? `${Math.max(2, (point.income / max) * 100)}%` : 0 }}
              title={fmtMoney(point.income, summary.baseCurrency)}
            />
            <div
              className="w-2.5 rounded-t bg-expense/80"
              style={{ height: point.expense > 0 ? `${Math.max(2, (point.expense / max) * 100)}%` : 0 }}
              title={fmtMoney(point.expense, summary.baseCurrency)}
            />
          </div>
          <span className="truncate text-center text-[10px] text-muted-foreground">
            {point.label}
          </span>
        </div>
      ))}
    </div>
  );
}
