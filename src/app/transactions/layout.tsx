import { SignOutButton } from "@/components/auth/sign-out-button";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function TransactionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-3">
        <span className="text-sm font-medium">Clarity for Sellers</span>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <NotificationBell />
          <SignOutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
