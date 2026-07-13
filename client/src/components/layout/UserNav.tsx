import {
  ChevronsUpDown,
  LogOut,
  Settings,
  User,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function UserNav() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const roleNames: Record<string, string> = {
    ADMIN: "Administrator",
    HR: "HR",
    INSTRUCTOR: "Instructor",
    EMPLOYEE: "Employee",
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <span>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
              <Avatar className="h-9 w-9 rounded-lg">
                <AvatarImage
                  src=""
                  alt={user.name}
                />

                <AvatarFallback className="rounded-lg bg-emerald-700 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>

              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-semibold">
                  {user.name}
                </span>

                <span className="truncate text-xs text-muted-foreground">
                  {roleNames[user.role]}
                </span>
              </div>

                <ChevronsUpDown className="ml-auto h-4 w-4" />
              </SidebarMenuButton>
            </span>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side="top"
            align="end"
            className="w-45 bg-white/50 backdrop-blur-sm"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-emerald-700 text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div>
                    <p className="font-medium">
                      {user.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() =>
                  navigate("/profile")
                }
              >
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() =>
                  navigate("/settings")
                }
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="text-red-600"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}