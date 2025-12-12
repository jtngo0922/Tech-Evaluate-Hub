import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ClipboardList, Cpu, Download } from "lucide-react";
import Dashboard from "@/pages/dashboard";
import SubmitUpdate from "@/pages/submit-update";
import TechEvaluations from "@/pages/tech-evaluations";
import Export from "@/pages/export";
import NotFound from "@/pages/not-found";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/submit", label: "Submit Update", icon: ClipboardList },
  { path: "/evaluations", label: "Tech Evaluations", icon: Cpu },
  { path: "/export", label: "Export", icon: Download },
];

function NavItem({
  path,
  label,
  icon: Icon,
  isActive,
}: {
  path: string;
  label: string;
  icon: React.ElementType;
  isActive: boolean;
}) {
  return (
    <Link
      href={path}
      className={cn(
        "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover-elevate active-elevate-2"
      )}
      data-testid={`nav-${path.replace("/", "") || "dashboard"}`}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

function Header() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 bg-background border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary">
              <span className="text-primary-foreground font-bold text-sm">SPS</span>
            </div>
            <span className="font-semibold text-lg hidden md:inline">
              Weekly Check-In
            </span>
          </div>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <NavItem
                key={item.path}
                path={item.path}
                label={item.label}
                icon={item.icon}
                isActive={location === item.path}
              />
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/submit" component={SubmitUpdate} />
      <Route path="/evaluations" component={TechEvaluations} />
      <Route path="/export" component={Export} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <div className="min-h-screen bg-background">
            <Header />
            <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
              <Router />
            </main>
          </div>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
