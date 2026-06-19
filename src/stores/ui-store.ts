"use client";

import { create } from "zustand";

export interface Toast {
  id: string;
  title: string;
  body?: string;
  category?: string;
}

interface UIState {
  notificationPanelOpen: boolean;
  openNotificationPanel: () => void;
  closeNotificationPanel: () => void;
  toggleNotificationPanel: () => void;

  toasts: Toast[];
  pushToast: (toast: Omit<Toast, "id"> & { id?: string }) => void;
  dismissToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  notificationPanelOpen: false,
  openNotificationPanel: () => set({ notificationPanelOpen: true }),
  closeNotificationPanel: () => set({ notificationPanelOpen: false }),
  toggleNotificationPanel: () =>
    set((state) => ({ notificationPanelOpen: !state.notificationPanelOpen })),

  toasts: [],
  pushToast: (toast) =>
    set((state) => {
      const id =
        toast.id ??
        (typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`);
      if (state.toasts.some((t) => t.id === id)) return state;
      return { toasts: [...state.toasts, { ...toast, id }] };
    }),
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
