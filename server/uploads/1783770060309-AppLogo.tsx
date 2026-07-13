import logo from "@/assets/pia-logo.svg";
import { useSidebar } from "@/components/ui/sidebar";

export function AppLogo() {
  const { state } = useSidebar();

  const collapsed = state === "collapsed";

  return (
    <div className="flex flex-col py-2 px-2">

      <img
        src={logo}
        alt="PIA"
        className="h-30 w-30 object-contain"
      />

      {!collapsed && (
        <h1 className="text-sm font-bold leading-none text-foreground">
          PIA LMS
        </h1>
      )}
      
    </div>
  );
}