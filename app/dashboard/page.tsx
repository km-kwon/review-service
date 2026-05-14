import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  FilePlus2,
  Layers3,
  PencilLine,
  Sparkles,
  TriangleAlert
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { store } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const applications = store.applications;
  const episodeCount = store.episodeCards.length;
  const draftCount = Object.keys(store.drafts).length;
  const needsReview = store.episodeCards.filter((card) => card.status === "draft").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Dashboard</p>
          <h2 className="text-2xl font-semibold tracking-normal">오늘 이어서 할 지원 작업</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/memory/import">
              <FilePlus2 className="h-4 w-4" />
              Import memory
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/applications/new">
              <BriefcaseBusiness className="h-4 w-4" />
              New application
            </Link>
          </Button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Layers3}
          label="Episode cards"
          value={episodeCount.toString()}
          hint={`${store.episodeCards.filter((card) => card.status === "confirmed").length} confirmed`}
        />
        <MetricCard
          icon={PencilLine}
          label="Drafts"
          value={draftCount.toString()}
          hint={`${needsReview} cards need review`}
        />
        <MetricCard
          icon={BriefcaseBusiness}
          label="Applications"
          value={applications.length.toString()}
          hint="active workspaces"
        />
        <MetricCard
          icon={BadgeCheck}
          label="Interview safe"
          value="82%"
          hint="demo trace coverage"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Recent applications</CardTitle>
                <CardDescription>회사/JD 분석부터 면접 대비까지 이어지는 작업공간입니다.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/applications/new">
                  Create
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Prompts</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Open</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell className="font-medium">{application.company}</TableCell>
                    <TableCell>{application.role}</TableCell>
                    <TableCell>
                      <Badge variant="indigo">{application.status}</Badge>
                    </TableCell>
                    <TableCell>{application.prompts.length}</TableCell>
                    <TableCell>{formatDate(application.updated_at)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/applications/${application.id}`}>Workspace</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI workflow readiness</CardTitle>
              <CardDescription>모든 AI 결과는 저장 전에 Zod로 검증됩니다.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ReadinessRow label="Episode extraction" value={90} />
              <ReadinessRow label="Prompt strategy" value={78} />
              <ReadinessRow label="Claim trace" value={70} />
              <ReadinessRow label="Interview prep" value={84} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Review queue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {store.episodeCards
                .filter((card) => card.status === "draft")
                .map((card) => (
                  <div key={card.id} className="rounded-md border bg-card p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{card.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{card.one_line_summary}</p>
                      </div>
                      <TriangleAlert className="h-4 w-4 shrink-0 text-amber-600" />
                    </div>
                  </div>
                ))}
              <Button variant="outline" className="w-full" asChild>
                <Link href="/episodes">
                  <Sparkles className="h-4 w-4" />
                  Review episodes
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint
}: {
  icon: typeof Layers3;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <Badge variant="secondary">{hint}</Badge>
        </div>
        <div className="mt-5">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-3xl font-semibold tracking-normal">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ReadinessRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}
