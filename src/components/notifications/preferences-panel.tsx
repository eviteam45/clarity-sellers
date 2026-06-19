"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { fetchPreferences } from "@/lib/data/notifications-client";
import { setPreferenceAction } from "@/app/notifications/actions";
import {
  NOTIFICATION_CATEGORIES,
  type NotificationCategory,
  type NotificationPreferences,
} from "@/lib/data/notification-types";

export function PreferencesPanel() {
  const queryClient = useQueryClient();
  const key = queryKeys.notifications.preferences();

  const { data: prefs } = useQuery({ queryKey: key, queryFn: fetchPreferences });

  const mutation = useMutation({
    mutationFn: ({
      category,
      enabled,
    }: {
      category: NotificationCategory;
      enabled: boolean;
    }) => setPreferenceAction(category, enabled),

    onMutate: async ({ category, enabled }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<NotificationPreferences>(key);
      queryClient.setQueryData<NotificationPreferences>(key, (old) =>
        old ? { ...old, [category]: enabled } : old,
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  if (!prefs) return null;

  return (
    <section className="mt-10">
      <h2 className="text-sm font-semibold">Notification preferences</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Disabled categories are hidden from the center and won’t toast.
      </p>
      <ul className="mt-3 flex flex-col gap-1">
        {NOTIFICATION_CATEGORIES.map((category) => (
          <li
            key={category}
            className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted"
          >
            <span className="text-sm capitalize">{category}</span>
            <input
              type="checkbox"
              checked={prefs[category]}
              onChange={(e) =>
                mutation.mutate({ category, enabled: e.target.checked })
              }
              aria-label={`Toggle ${category} notifications`}
              className="h-4 w-4"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
