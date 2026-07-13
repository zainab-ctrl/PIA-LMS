import { NavLink } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { AppLogo } from "./AppLogo";
import { UserNav } from "./UserNav";
import { navigation } from "./navigation";
import { useAuth } from "@/hooks/useAuth";

export function AppSidebar() {

const { user }=useAuth();

const menuItems =
navigation.filter(
(item)=>
user &&
item.roles.includes(
user.role
));


return (
<Sidebar collapsible="icon">

<SidebarHeader>
<AppLogo />
</SidebarHeader>

<SidebarContent>
<SidebarGroup>
<SidebarGroupContent>
<SidebarMenu>{

menuItems.map(
(item)=>(
<SidebarMenuItem key={item.title} >
<SidebarMenuButton
render={ <NavLink
to={item.url}
end={
item.url === "/dashboard"
}>
<item.icon />
<span>
{item.title}
</span>
</NavLink>}
/>
</SidebarMenuItem>
))}

</SidebarMenu>
</SidebarGroupContent>
</SidebarGroup>
</SidebarContent>

<SidebarFooter>
<UserNav />
</SidebarFooter>

</Sidebar>

);
}