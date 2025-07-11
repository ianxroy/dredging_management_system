import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string;
  value: string;
  Icon: LucideIcon;
}

export function StatCard({ title, value, Icon }: StatCardProps) {
  return (
    <Card className="text-center p-4">
      <CardHeader className="p-0 flex-row justify-center items-center mb-2">
        <Icon className="h-8 w-8 text-primary" />
      </CardHeader>
      <CardContent className="p-0">
        <div className="text-2xl font-bold font-headline">{value}</div>
        <p className="text-xs text-muted-foreground">
          {title}
        </p>
      </CardContent>
    </Card>
  )
}
