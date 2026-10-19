export type BoardMember = {
  id: string;
  full_name: string;
  position: string;
  department: string | null;
  profile_photo_url: string | null;
  bio: string | null;
  display_order: number;
  active: boolean;
  created_at?: string;
};

export type Event = {
  id: string;
  name: string;
  slug: string;
  date: string;
  time: string | null;
  location: string | null;
  event_type: string;
  description: string;
  cover_image_url: string | null;
  registration_link: string | null;
  status: "published" | "draft" | string;
  created_at?: string;
};
