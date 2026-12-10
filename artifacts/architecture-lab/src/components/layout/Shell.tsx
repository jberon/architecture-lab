import { Link, useLocation } from "wouter";
import { Activity, Menu, Settings2, Github, GitMerge, FileText, UserCircle, LayoutDashboard, Info, Cloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const HOW_IT_WORKS = [
  { href: "/lab", label: "Full Simulation Lab", icon: Activity },
  { href: "/architecture", label: "Architecture", icon: GitMerge },
  { href: "/decisions", label: "Standards & decisions", icon: FileText },
  { href: "/role", label: "Ownership & governance", icon: UserCircle },
  { href: "/guide", label: "Interactive Guide", icon: LayoutDashboard },
  { href: "/cloud-practice", label: "Azure learning example", icon: Cloud },
  { href: "/about", label: "About", icon: Info },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background font-sans text-foreground">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-6xl mx-auto flex h-14 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center space-x-2 transition-opacity hover:opacity-80">
              <Settings2 className="h-5 w-5 text-primary" />
              <span className="font-bold tracking-tight">Architecture Lab</span>
            </Link>
            <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-muted-foreground">
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-foreground outline-none">
                  Explore details
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  {HOW_IT_WORKS.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href} className="flex items-center w-full cursor-pointer">
                        <item.icon className="mr-2 h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex gap-2">
              <Button variant="ghost" size="sm" asChild>
                <a href="https://joshuaberon.com" target="_blank" rel="noreferrer">
                  Portfolio
                </a>
              </Button>
            </div>
            {/* Mobile Menu */}
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Menu className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/">Guided Demo</Link>
                  </DropdownMenuItem>
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Explore details</div>
                  {HOW_IT_WORKS.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href} className="flex items-center">
                        <item.icon className="mr-2 h-4 w-4" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-grid-pattern">
        {children}
      </main>
      
      <footer className="border-t border-border/40 py-6 md:py-0">
        <div className="container max-w-6xl mx-auto flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row px-4 md:px-6">
          <p className="text-balance text-center text-xs leading-loose text-muted-foreground md:text-left">
            Browser-local simulation. No real clinical integrations. Data is synthetic.
          </p>
        </div>
      </footer>
    </div>
  );
}
