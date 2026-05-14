import { Database, FileSearch, LockKeyhole, PencilLine } from "lucide-react";

import { SignInPanel } from "@/components/sign-in-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const readiness = [
  { label: "Supabase Auth/RLS", icon: LockKeyhole, value: "ready" },
  { label: "Experience bank", icon: Database, value: "demo seeded" },
  { label: "OpenAI file_search", icon: FileSearch, value: "env gated" },
  { label: "Editable drafts", icon: PencilLine, value: "ready" }
];

export default function HomePage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-h-[60vh] items-center">
        <SignInPanel />
      </div>
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>System status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {readiness.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center justify-between gap-3 rounded-md border p-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                <span className="text-xs text-muted-foreground">{item.value}</span>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
