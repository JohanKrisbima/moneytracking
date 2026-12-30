import { ReactNode, useState } from "react";
import MobileBottomNav from "./MobileBottomNav";
import MobileMenuSheet from "./MobileMenuSheet";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

type AppLayoutProps = {
    children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--on-surface)]">
            <Sidebar />

            {/* Mobile menu overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-[45] bg-black/35 backdrop-blur-[2px] lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Mobile Bottom Sheet Menu */}
            <MobileMenuSheet
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="min-h-screen lg:pl-[312px]">
                <div className="px-4 pb-24 pt-4 sm:px-6 lg:px-6 lg:py-4">
                    <Navbar
                        onMenuClick={() => setSidebarOpen((value) => !value)}
                    />

                    <main>{children}</main>
                </div>
            </div>

            <MobileBottomNav
                isMenuOpen={sidebarOpen}
                onOpenMenu={() => setSidebarOpen((value) => !value)}
            />
        </div>
    );
}
