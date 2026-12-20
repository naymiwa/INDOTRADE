import { Sparkles, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/** Says plainly whether a real model or the offline parser is behind the agent. */
export function AgentModeBadge({ claude, label, help }: { claude: boolean; label: string; help: string }) {
  return (
    <Badge tone={claude ? "sage" : "outline"} title={help} className="py-1">
      {claude ? <Sparkles aria-hidden /> : <WifiOff aria-hidden />} {label}
    </Badge>
  );
}
