import { redirect } from "next/navigation";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { auth } from "@/lib/auth";
import { getPreferences, listNotifications } from "@/lib/data/notifications";
import { queryKeys } from "@/lib/query/keys";
import { NotificationList } from "@/components/notifications/notification-list";
import { PreferencesPanel } from "@/components/notifications/preferences-panel";
import { OfflineNotice } from "@/components/realtime/offline-notice";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session) redirect("/signin");

  const queryClient = new QueryClient();
  await queryClient.prefetchInfiniteQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: () => listNotifications(session.userId, null),
    initialPageParam: null,
  });
  await queryClient.prefetchQuery({
    queryKey: queryKeys.notifications.preferences(),
    queryFn: () => getPreferences(session.userId),
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Notifications</h1>
      <OfflineNotice />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <NotificationList />
        <PreferencesPanel />
      </HydrationBoundary>
    </main>
  );
}
