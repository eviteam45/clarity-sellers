export const queryKeys = {
  documents: (listingId: string) => ["documents", listingId] as const,
  offers: (listingId: string) => ["offers", listingId] as const,
  disclosures: (listingId: string) => ["disclosures", listingId] as const,
  repairs: (listingId: string) => ["repairs", listingId] as const,
  stages: (listingId: string) => ["stages", listingId] as const,
  notifications: {
    list: () => ["notifications", "list"] as const,
    recent: () => ["notifications", "recent"] as const,
    unreadCount: () => ["notifications", "unread-count"] as const,
    preferences: () => ["notifications", "preferences"] as const,
  },
} as const;
