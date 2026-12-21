import { Sparkles, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/** Says plainly whether a real model or the offline parser is behind the agent. */
export function AgentModeBadge({ live, label, help }: { live: boolean; label: string; help: string }) {
  return (
    <Badge tone={live ? "sage" : "outline"} title={help} className="py-1">
      {live ? <Sparkles aria-hidden /> : <WifiOff aria-hidden />} {label}
    </Badge>
  );
}
