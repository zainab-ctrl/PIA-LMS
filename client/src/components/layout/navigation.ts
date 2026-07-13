import {
  LayoutDashboard,
  Users,
  BookOpen,
  Award,
  FileText,
  Settings,
  User,
} from "lucide-react";

import type {
  UserRole,
} from "@/types/auth";


export interface NavItem {

  title:string;

  url:string;

  icon:any;

  roles:UserRole[];

}



export const navigation:NavItem[] = [

  {
    title:"Dashboard",
    url:"/dashboard",
    icon:LayoutDashboard,

    roles:[
      "ADMIN",
      "HR",
      "INSTRUCTOR",
      "EMPLOYEE",
    ],
  },


  {
    title:"Users",
    url:"/users",
    icon:Users,

    roles:[
      "ADMIN",
    ],
  },


  {
    title:"Courses",
    url:"/courses",
    icon:BookOpen,

    roles:[
      "ADMIN",
      "HR",
      "INSTRUCTOR",
      "EMPLOYEE",
    ],
  },

  {
    title:"Certificates",
    url:"/certificates",
    icon:Award,

    roles:[
      "ADMIN",
      "HR",
      "INSTRUCTOR",
      "EMPLOYEE",
    ],
  },

  {
    title:"Reports",
    url:"/reports",
    icon:FileText,

    roles:[
      "ADMIN",
    ],
  },


  {
    title:"Settings",
    url:"/settings",
    icon:Settings,

    roles:[
      "ADMIN",
    ],
  },


  {
    title:"Profile",
    url:"/profile",
    icon:User,

    roles:[
      "ADMIN",
      "HR",
      "INSTRUCTOR",
      "EMPLOYEE",
    ],
  },


];