"use client";

import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { markAllReadAction, markReadAction } from "@/app/notifications/actions";
import type {
  AppNotification,
  NotificationsPage,
} from "@/lib/data/notification-types";

export function useMarkRead() {
  const queryClient = useQueryClient();
  const reconcile = () =>
    queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const patch = (shouldMark: (n: AppNotification) => boolean) => {
    const at = new Date().toISOString();
    const mapPage = (page: NotificationsPage): NotificationsPage => ({
      ...page,
      items: page.items.map((n) =>
        shouldMark(n) && n.readAt === null ? { ...n, readAt: at } : n,
      ),
    });
    queryClient.setQueryData<NotificationsPage>(
      queryKeys.notifications.recent(),
      (p) => (p ? mapPage(p) : p),
    );
    queryClient.setQueryData<InfiniteData<NotificationsPage>>(
      queryKeys.notifications.list(),
      (d) => (d ? { ...d, pages: d.pages.map(mapPage) } : d),
    );
  };

  const isUnread = (id: string): boolean => {
    const list = queryClient.getQueryData<InfiniteData<NotificationsPage>>(
      queryKeys.notifications.list(),
    );
    const inList = list?.pages.flatMap((p) => p.items).find((n) => n.id === id);
    if (inList) return inList.readAt === null;
    const recent = queryClient.getQueryData<NotificationsPage>(
      queryKeys.notifications.recent(),
    );
    return recent?.items.find((n) => n.id === id)?.readAt === null;
  };

  const markOne = useMutation({
    mutationFn: (id: string) => markReadAction([id]),
    onMutate: (id) => {
      const wasUnread = isUnread(id);
      patch((n) => n.id === id);
      if (wasUnread) {
        queryClient.setQueryData<number>(
          queryKeys.notifications.unreadCount(),
          (c) => Math.max(0, (c ?? 0) - 1),
        );
      }
    },
    onError: reconcile,
    onSettled: reconcile,
  });

  const markAll = useMutation({
    mutationFn: () => markAllReadAction(),
    onMutate: () => {
      patch(() => true);
      queryClient.setQueryData<number>(
        queryKeys.notifications.unreadCount(),
        0,
      );
    },
    onError: reconcile,
    onSettled: reconcile,
  });

  return { markOne, markAll };
}
