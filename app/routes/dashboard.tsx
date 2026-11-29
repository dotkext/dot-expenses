import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import type { Route } from "./+types/dashboard";

import { useI18n } from "@/components/i18n-provider";
import { MonthNav } from "@/components/features/month-nav";
import { PageHeader } from "@/components/features/page-header";
import { DashboardGrid } from "@/components/widgets/dashboard-grid";
import { apiGet } from "@/lib/api";
import { currentMonth, isValidMonthStr } from "@/lib/dates";
import { qk } from "@/lib/query-keys";
import type { DashboardSummary, WidgetLayoutItem } from "@/lib/types";
import { requireAuth } from "@/server/auth.service";
import { getDashboardSummary, getLayout } from "@/server/dashboard.service";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireAuth(request);
  const monthParam = new URL(request.url).searchParams.get("month");
  const month = isValidMonthStr(monthParam) ? monthParam : currentMonth();

  const [summary, layout] = await Promise.all([
    getDashboardSummary(user, month),
    getLayout(user.id),
  ]);

  return { summary, layout, month, userName: user.name };
}

export default function DashboardPage({ loaderData }: Route.ComponentProps) {
  const { t } = useI18n();
  const [, setSearchParams] = useSearchParams();
  const month = loaderData.month;
  const firstName = loaderData.userName.split(/\s+/)[0] || loaderData.userName;

  const summaryQuery = useQuery({
    queryKey: qk.dashboard(month),
    queryFn: () => apiGet<DashboardSummary>(`/api/dashboard/summary?month=${month}`),
    initialData: loaderData.summary,
    staleTime: 15_000,
  });

  function onMonthChange(next: string) {
    setSearchParams(next === currentMonth() ? {} : { month: next }, { replace: true });
  }

  return (
    <div className="mx-auto grid max-w-[1500px] gap-6 pt-2">
      <PageHeader
        title={t("dashboard.greeting", { name: firstName })}
        description={
          <>
            {t("dashboard.greetingSubtitle")}
            {summaryQuery.data?.baseCurrency ? (
              <span className="text-muted-foreground/70">
                {" · "}
                {t("dashboard.amountsIn", { currency: summaryQuery.data.baseCurrency })}
              </span>
            ) : null}
          </>
        }
        actions={<MonthNav month={month} onChange={onMonthChange} />}
      />

      <DashboardGrid
        summary={summaryQuery.data}
        initialLayout={loaderData.layout as WidgetLayoutItem[]}
        initialMonth={month}
      />
    </div>
  );
}
