"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Package, MapPin, Warehouse, AlertCircle } from "lucide-react"

export function NavMenu() {
  const pathname = usePathname()

  const links = [
    { href: "/", label: "Dashboard", icon: Warehouse },
    { href: "/locations", label: "Locations", icon: MapPin },
    { href: "/items", label: "Items", icon: Package },
    { href: "/low-stock", label: "Low Stock", icon: AlertCircle },
  ]

  return (
    <nav className="flex items-center gap-6">
      {links.map((link) => {
        const Icon = link.icon
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2 text-sm font-medium transition-colors hover:text-foreground",
              pathname === link.href ? "text-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
