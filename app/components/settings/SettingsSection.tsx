import { Card, CardAction, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export function SettingsSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="gap-3 border-2 shadow-pop">
      <CardHeader>
        <CardTitle className="font-dot text-base font-normal">{title}</CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">{children}</CardContent>
    </Card>
  );
}
