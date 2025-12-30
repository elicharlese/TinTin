import LocalCafeIcon from "@mui/icons-material/LocalCafe"
import { cn } from "@/lib/utils"

export function TinCanLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-md bg-primary/10 p-[9px] text-primary ml-2",
        className,
      )}
    >
      <LocalCafeIcon fontSize="medium" />
    </span>
  )
}
