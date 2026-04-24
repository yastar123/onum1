import { Badge } from "@/components/ui/badge";

type Status = "WAITING" | "WAITING_RETRY" | "OTP_RECEIVED" | "FINISHED" | "CANCELLED" | "PENDING" | "APPROVED" | "REJECTED";

export function StatusBadge({ status }: { status: string }) {
  let variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" = "default";
  
  switch (status as Status) {
    case "OTP_RECEIVED":
    case "FINISHED":
    case "APPROVED":
      variant = "success";
      break;
    case "WAITING":
    case "WAITING_RETRY":
    case "PENDING":
      variant = "warning";
      break;
    case "CANCELLED":
    case "REJECTED":
      variant = "destructive";
      break;
    default:
      variant = "secondary";
  }

  // Add custom success/warning variants to Badge or just use tailwind classes
  const classes = {
    success: "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 hover:bg-emerald-500/25 border-emerald-500/30",
    warning: "bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 hover:bg-amber-500/25 border-amber-500/30",
    destructive: "bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 hover:bg-rose-500/25 border-rose-500/30",
    default: "",
    secondary: "",
    outline: ""
  };

  return (
    <Badge 
      variant={["success", "warning"].includes(variant) ? "outline" : variant as any} 
      className={classes[variant as keyof typeof classes]}
    >
      {status.replace("_", " ")}
    </Badge>
  );
}
