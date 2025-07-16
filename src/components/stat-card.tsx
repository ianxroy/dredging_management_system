
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import Link from "next/link"

interface StatCardProps {
  title: string;
  value: string;
  Icon: LucideIcon;
  href: string;
}

export function StatCard({ title, value, Icon, href }: StatCardProps) {
  return (
    <Link href={href} className="block h-full">
      <Card className="h-full flex flex-col justify-between hover:bg-muted/50 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
        </CardContent>
      </Card>
    </Link>
  )
}
