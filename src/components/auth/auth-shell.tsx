import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="p-6">{children}</CardContent>
    </Card>
  );
}
