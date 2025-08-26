import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Home,
  BarChart3,
  BookOpen,
  FileText,
  Menu,
  X,
  Activity,
  Sparkles,
  Cpu,
  Network,
  Zap,
  ChevronRight,
  Settings,
  HelpCircle,
  Moon,
  Sun,
  Database,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  Brain,
  FolderOpen,
} from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  {
    icon: Home,
    label: "Dashboard",
    href: "/",
    color: "from-blue-500 to-cyan-500",
    description: "Control Center"
  },
  {
    icon: BarChart3,
    label: "Analysis Results",
    href: "/analysis-results",
    color: "from-purple-500 to-pink-500",
    description: "Document Intelligence"
  },
  {
    icon: FolderOpen,
    label: "Team Tasks",
    href: "/team-tasks",
    color: "from-indigo-500 to-blue-500",
    description: "Task Management"
  },
  {
    icon: Database,
    label: "Database Viewer",
    href: "/database",
    color: "from-orange-500 to-red-500",
    description: "Data Management"
  },
  {
    icon: Cpu,
    label: "AI Chat",
    href: "/ai-chat",
    color: "from-violet-500 to-purple-500",
    description: "AI Assistant"
  },
  {
    icon: MessageSquare,
    label: "Notifications",
    href: "/notifications",
    color: "from-rose-500 to-orange-500",
    description: "Circular Alerts"
  },
  {
    icon: BookOpen,
    label: "Documentation",
    href: "/documentation",
    color: "from-emerald-500 to-teal-500",
    description: "System Guide"
  },
];

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [location] = useLocation();
  const [darkMode, setDarkMode] = useState(false);
  const [activeParticles, setActiveParticles] = useState(true);

  useEffect(() => {
    // Close sidebar on route change (mobile)
    setSidebarOpen(false);
  }, [location]);

  // Generate animated particles for background
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 2,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
  }));

  return (
    <div className={cn("min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50", darkMode && "dark from-slate-950 via-slate-900 to-blue-950")}>
      {/* Animated Background Particles */}
      {activeParticles && (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute opacity-20"
              style={{
                left: `${particle.initialX}%`,
                top: `${particle.initialY}%`,
                animation: `float ${particle.duration}s infinite ease-in-out ${particle.delay}s`,
              }}
            >
              <div
                className="bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-xl"
                style={{
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700 z-50">
        <div className="flex items-center justify-between h-full px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Cpu className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            </div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">SEBI Agent</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDarkMode(!darkMode)}
            className="hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700 z-40 transform transition-all duration-300 ease-in-out",
          "lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:top-0 top-16",
          sidebarCollapsed ? "w-20" : "w-72"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="hidden lg:flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
            <div className={cn("flex items-center", sidebarCollapsed ? "justify-center w-full" : "space-x-3")}>
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Cpu className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-lg" />
              </div>
              {!sidebarCollapsed && (
                <div>
                  <h1 className="text-lg font-bold text-slate-800 dark:text-slate-200">DocFlow AI</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Document Intelligence Platform</p>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(true)}
                className="hover:bg-slate-100 dark:hover:bg-slate-800 h-8 w-8"
              >
                <PanelLeftClose className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Agent Status */}
          <div className={cn(
            "mx-4 mt-4 p-3 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950 rounded-xl border border-emerald-200 dark:border-emerald-800",
            sidebarCollapsed && "mx-2"
          )}>
            <div className={cn(
              "flex items-center",
              sidebarCollapsed ? "justify-center" : "justify-between"
            )}>
              <div className={cn(
                "flex items-center",
                sidebarCollapsed ? "justify-center" : "space-x-2"
              )}>
                <div className="relative">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                </div>
                {!sidebarCollapsed && (
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Agent Active</span>
                )}
              </div>
              {!sidebarCollapsed && (
                <div className="flex items-center space-x-1">
                  <Zap className="w-3 h-3 text-yellow-500 animate-pulse" />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Processing</span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={cn(
                      "group relative flex items-center rounded-xl transition-all duration-200",
                      sidebarCollapsed ? "justify-center px-2 py-3" : "space-x-3 px-4 py-3",
                      isActive
                        ? "bg-gradient-to-r " + item.color + " text-white shadow-lg scale-[1.02]"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                    )}
                  >
                    {/* Animated background effect */}
                    {isActive && (
                      <div className="absolute inset-0 rounded-xl bg-white/20 animate-pulse" />
                    )}
                    
                    <div className={cn(
                      "relative z-10 p-2 rounded-lg transition-all duration-200",
                      isActive 
                        ? "bg-white/20" 
                        : "bg-slate-100 dark:bg-slate-800 group-hover:scale-110"
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    
                    {!sidebarCollapsed && (
                      <div className="relative z-10 flex-1">
                        <p className={cn(
                          "font-medium text-sm",
                          isActive ? "text-white" : "text-slate-700 dark:text-slate-300"
                        )}>
                          {item.label}
                        </p>
                        <p className={cn(
                          "text-xs",
                          isActive ? "text-white/80" : "text-slate-500 dark:text-slate-500"
                        )}>
                          {item.description}
                        </p>
                      </div>
                    )}
                    
                    {isActive && !sidebarCollapsed && (
                      <ChevronRight className="w-4 h-4 text-white/80 animate-pulse" />
                    )}
                  </div>
                </Link>
              );
            })}
          </nav>

          

          {/* Sidebar Footer */}
          <div className={cn(
            "p-4 border-t border-slate-200 dark:border-slate-700 space-y-2",
            sidebarCollapsed && "p-2"
          )}>
            {sidebarCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(false)}
                className="w-full h-10 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size={sidebarCollapsed ? "icon" : "sm"}
              className={cn(
                "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200",
                sidebarCollapsed ? "w-full" : "w-full justify-start"
              )}
            >
              <Settings className="w-4 h-4" />
              {!sidebarCollapsed && <span className="ml-2">Settings</span>}
            </Button>
            <Button
              variant="ghost"
              size={sidebarCollapsed ? "icon" : "sm"}
              className={cn(
                "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200",
                sidebarCollapsed ? "w-full" : "w-full justify-start"
              )}
            >
              <HelpCircle className="w-4 h-4" />
              {!sidebarCollapsed && <span className="ml-2">Help & Support</span>}
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main
        className={cn(
          "relative z-10 transition-all duration-300",
          sidebarCollapsed ? "lg:ml-20" : "lg:ml-72",
          "pt-16 lg:pt-0"
        )}
      >
        <div className="relative">
          {/* Animated header decoration */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-950/50 pointer-events-none" />
          
          {/* Floating orbs */}
          <div className="absolute top-10 right-10 w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-3xl opacity-20 animate-float" />
          <div className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full blur-3xl opacity-20 animate-float-delayed" />
          
          {children}
        </div>
      </main>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          33% { transform: translateY(-20px) rotate(120deg); }
          66% { transform: translateY(10px) rotate(240deg); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(-15px) translateX(10px); }
          50% { transform: translateY(5px) translateX(-5px); }
          75% { transform: translateY(-10px) translateX(-10px); }
        }
        
        @keyframes loading {
          0% { width: 0%; }
          50% { width: 100%; }
          100% { width: 0%; }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}