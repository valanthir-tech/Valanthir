import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import SuperAdminSidebarNew from "@/components/SuperAdminSidebarNew"
import AdminBottomNav from "@/components/AdminBottomNav"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/components/ui/breadcrumb"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <SuperAdminSidebarNew />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pb-24 lg:pb-4">
          {children}
        </div>
      </SidebarInset>
      <AdminBottomNav />
    </SidebarProvider>
  )
}
