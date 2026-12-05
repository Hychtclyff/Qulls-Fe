'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Activity,
  AlertTriangle,
  Award,
  Bell,
  Briefcase,
  CalendarDays,
  FolderGit2,
  LayoutDashboard,
  ListTodo,
  LogOut,
  PlugZap,
  Server,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { clearAdminToken, getAdminLoginPath } from '@/lib/auth/admin-auth';
import { Button } from '@/common/components/public/ui/button';
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  Sidebar,
} from '@/common/components/public/ui/sidebar';

export type AdminTab =
  | 'overview'
  | 'profiles'
  | 'career'
  | 'achievements'
  | 'projects'
  | 'messages'
  | 'finance'
  | 'integrations'
  | 'tasks'
  | 'schedules'
  | 'error-logs'
  | 'visitor-logs'
  | 'system';

interface SidebarProps extends React.ComponentProps<typeof Sidebar> {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  className?: string;
}

const MENU_GROUPS: {
  label: string;
  labelClass: string;
  items: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[];
}[] = [
  {
    label: 'Dashboard',
    labelClass: 'text-indigo-400',
    items: [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }],
  },
  {
    label: 'Portfolio CMS',
    labelClass: 'text-cyan-400',
    items: [
      { id: 'profiles', label: 'Profile & Socials', icon: User },
      { id: 'career', label: 'Karir & Pendidikan', icon: Briefcase },
      { id: 'achievements', label: 'Pencapaian', icon: Award },
      { id: 'projects', label: 'Projects', icon: FolderGit2 },
      { id: 'messages', label: 'Pesan Masuk', icon: Bell },
      { id: 'integrations', label: 'Integrations & Sync', icon: PlugZap },
    ],
  },
  {
    label: 'Productivity',
    labelClass: 'text-cyan-400',
    items: [
      { id: 'tasks', label: 'Tasks', icon: ListTodo },
      { id: 'schedules', label: 'Schedules', icon: CalendarDays },
      { id: 'finance', label: 'Keuangan Kakeibo', icon: Wallet },
      { id: 'visitor-logs', label: 'Log Pengunjung', icon: Activity },
      { id: 'error-logs', label: 'Log Error', icon: AlertTriangle },
      { id: 'system', label: 'System & Config', icon: Server },
    ],
  },
];

export const AppSidebar = ({ activeTab, setActiveTab, ...props }: SidebarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    clearAdminToken();
    queryClient.clear();
    toast.success('Signed out');
    router.replace(getAdminLoginPath(pathname));
  };

  return (
    <ShadcnSidebar
      collapsible="offcanvas"
      {...props}
      className="border-r border-indigo-900/50 bg-[#0f172a] text-slate-300 shadow-2xl"
    >
      <div className="pointer-events-none absolute top-0 left-0 z-0 h-full w-full bg-gradient-to-b from-[#0f172a] to-[#1e1b4b]"></div>
      <div className="pointer-events-none absolute top-0 left-0 z-0 h-32 w-full bg-gradient-to-b from-indigo-500/10 to-transparent"></div>

      <SidebarHeader className="relative z-10 border-b border-slate-800 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.5)]">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-mono text-lg font-bold tracking-widest text-white">
              QULLS<span className="text-indigo-400">.ADMIN</span>
            </h1>
            <p className="text-[10px] tracking-widest text-slate-400 uppercase">
              Administrator Console
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="custom-scrollbar relative z-10 p-2">
        {MENU_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel
              className={`mb-2 px-2 font-mono text-[10px] tracking-widest uppercase opacity-70 ${group.labelClass}`}
            >
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      type="button"
                      isActive={activeTab === item.id}
                      tooltip={item.label}
                      onClick={() => setActiveTab(item.id)}
                      className="h-10 rounded-r-xl border-r-2 border-transparent px-3 font-mono text-xs tracking-wider text-slate-400 transition-all hover:border-indigo-500/30 hover:bg-slate-900/50 hover:text-indigo-300 data-[active=true]:border-indigo-500 data-[active=true]:bg-gradient-to-l data-[active=true]:from-slate-900 data-[active=true]:to-transparent data-[active=true]:text-indigo-300 data-[active=true]:shadow-[inset_-10px_0_20px_-10px_rgba(99,102,241,0.3)]"
                    >
                      <item.icon className="size-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="relative z-10 border-t border-slate-800 bg-slate-900/50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
              A
            </div>
            <div>
              <p className="text-xs font-bold text-white">Administrator</p>
              <p className="text-[10px] text-indigo-300">Signed in</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </ShadcnSidebar>
  );
};
