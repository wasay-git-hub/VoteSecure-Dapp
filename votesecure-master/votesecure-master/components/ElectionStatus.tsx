import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

interface ElectionStatusProps {
  status: "active" | "upcoming" | "completed";
  startDate?: string;
  endDate?: string;
}

export const ElectionStatus = ({ status, startDate, endDate }: ElectionStatusProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case "active":
        return {
          label: "Active",
          variant: "default" as const,
          description: "Election is currently in progress",
        };
      case "upcoming":
        return {
          label: "Upcoming",
          variant: "secondary" as const,
          description: "Election will begin soon",
        };
      case "completed":
        return {
          label: "Completed",
          variant: "outline" as const,
          description: "Election has ended",
        };
      default:
        return {
          label: "Unknown",
          variant: "secondary" as const,
          description: "Election status unknown",
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Card className="border-2">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">Election Status</h3>
            </div>
            <p className="text-sm text-muted-foreground">{config.description}</p>
            {startDate && endDate && (
              <p className="text-xs text-muted-foreground mt-2">
                {startDate} - {endDate}
              </p>
            )}
          </div>
          <Badge variant={config.variant} className="text-sm px-4 py-2">
            {config.label}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};
