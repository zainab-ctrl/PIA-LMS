import logo from "@/assets/pia-logo.svg";
import { useSidebar } from "@/components/ui/sidebar";

export function AppLogo() {
  const { state } = useSidebar();

  const collapsed = state === "collapsed";

  return (
    <div className="flex flex-col py-2 px-2 ">

      <img
        src={logo}
        alt="PIA"
        className="h-40 w-40 object-contain"
      />

      {!collapsed && (
        <h2 className="text-sm font-bold  text-slate-900">
          PIA LMS
        </h2>
      )}
      
    </div>
  );
}