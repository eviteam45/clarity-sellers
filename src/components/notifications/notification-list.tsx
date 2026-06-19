"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { fetchNotificationsPage } from "@/lib/data/notifications-client";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "./notification-item";
import { useMarkRead } from "./use-mark-read";

export function NotificationList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isError } =
    useInfiniteQuery({
      queryKey: queryKeys.notifications.list(),
      queryFn: ({ pageParam }) => fetchNotificationsPage(pageParam),
      initialPageParam: null as string | null,
      getNextPageParam: (last) => last.nextCursor,
    });

  const { markOne, markAll } = useMarkRead();

  if (isError) {
    return (
      <p className="mt-6 text-sm text-danger">Couldn’t load notifications.</p>
    );
  }

  const items = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="mt-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => markAll.mutate()}
          className="text-sm text-accent hover:underline"
        >
          Mark all read
        </button>
      </div>

      {items.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No notifications.</p>
      ) : (
        <ul className="mt-2 flex flex-col">
          {items.map((notification) => (
            <li key={notification.id} className="flex items-center gap-2">

              <div className="min-w-0 flex-1">
                <NotificationItem
                  notification={notification}
                  onActivate={(n) => markOne.mutate(n.id)}
                />
              </div>

              {notification.readAt === null ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markOne.mutate(notification.id)}
                >
                  Mark read
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {hasNextPage ? (
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      ) : null}
    </div>
  );
}
