import { Bell, CalendarDays, Search } from "lucide-react";
import { useEffect, useState, type KeyboardEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getNotifications, type NotificationItem } from "@/features/notifications/api/notifications.api";
import { useAuth } from "@/hooks/useAuth";

export function AppHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      if (!user?.role) return;

      try {
        const data = await getNotifications(user.role);
        setNotifications(data);
      } catch (error) {
        console.error(error);
        setNotifications([]);
      }
    };

    loadNotifications();
  }, [user?.role]);

  const handleSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;

    const normalized = trimmed.toLowerCase();
    const directRoutes: Array<[RegExp, string]> = [
      [/settings?|preferences?|account/i, "/settings"],
      [/certificates?|awards?/i, "/certificates"],
      [/notifications?|alerts?/i, "/notifications"],
      [/courses?|training|trainings|catalog/i, "/courses"],
      [/dashboard|home/i, "/"],
    ];

    const matchedRoute = directRoutes.find(([pattern]) => pattern.test(normalized));
    setSearchTerm(trimmed);
    navigate(matchedRoute ? matchedRoute[1] : `/courses?search=${encodeURIComponent(trimmed)}`);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSearch(searchTerm);
    }
  };

  const page =
    location.pathname === "/"
      ? "Dashboard"
      : location.pathname
          .split("/")
          .filter(Boolean)
          .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
          .join(" / ");

  const today = new Date().toLocaleDateString("en-PK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-40 flex h-16 justify-evenly shrink-0 items-center border-b bg-white/50 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold">{page}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="hidden w-full max-w-md lg:block">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            name="header-search"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            data-form-type="other"
            // data-lpignore="true"
            // data-bwignore="true"
            inputMode="search"
            aria-label="Search"
            placeholder="Search trainings, courses..."
            className="pl-9"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
          <CalendarDays className="h-4 w-4" />
          <span>{today}</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger>
            <span>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />}
              </Button>
            </span>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-80 bg-white p-0 shadow-lg">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />

            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className="flex cursor-pointer flex-col items-start gap-1 rounded-md p-3 "
                  onClick={() => {
                    const normalized = `${notification.title} ${notification.detail}`.toLowerCase();
                    if (normalized.includes("certificate")) {
                      navigate("/certificates");
                    } else if (normalized.includes("submission") || normalized.includes("course work") || normalized.includes("course")) {
                      navigate("/courses");
                    } else if (normalized.includes("notification") || normalized.includes("alert")) {
                      navigate("/notifications");
                    } else if (normalized.includes("setting")) {
                      navigate("/settings");
                    } else {
                      navigate("/notifications");
                    }
                  }}
                  onSelect={() => {
                    const normalized = `${notification.title} ${notification.detail}`.toLowerCase();
                    if (normalized.includes("certificate")) {
                      navigate("/certificates");
                    } else if (normalized.includes("submission") || normalized.includes("course work") || normalized.includes("course")) {
                      navigate("/courses");
                    } else if (normalized.includes("notification") || normalized.includes("alert")) {
                      navigate("/notifications");
                    } else if (normalized.includes("setting")) {
                      navigate("/settings");
                    } else {
                      navigate("/notifications");
                    }
                  }}
                >
                  <span className="font-medium text-slate-900 ">{notification.title}</span>
                  <span className="text-sm text-slate-500">{notification.detail}</span>
                </DropdownMenuItem>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-slate-500">No new notifications.</div>
            )}

            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/notifications")} className="hover:bg-emerald-200">View all notifications</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}