export type PensionStatus = "draft" | "published" | "archived";

export type RoomInfo = {
  name: string;
  capacity?: string;
  note?: string;
};

export type Pension = {
  id: string;
  slug: string;
  name: string;
  region: string | null;
  address: string | null;
  summary: string | null;
  description: string | null;
  amenities: string[] | null;
  rooms: RoomInfo[] | null;
  base_price: number | null;
  commission_rate: number;
  status: PensionStatus;
  is_flagship: boolean;
  sort_order: number;
  contact_phone: string | null;
  created_at: string;
  updated_at: string;
};

export type InquiryStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type Inquiry = {
  id: string;
  pension_id: string | null;
  guest_name: string;
  phone: string;
  email: string | null;
  check_in: string | null;
  check_out: string | null;
  guests: number | null;
  message: string | null;
  channel: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer: string | null;
  landing_path: string | null;
  status: InquiryStatus;
  admin_memo: string | null;
  quoted_amount: number | null;
  created_at: string;
  updated_at: string;
  pensions?: { name: string; slug: string } | null;
};

export type Visit = {
  id: number;
  path: string | null;
  channel: string | null;
  utm_source: string | null;
  session_id: string | null;
  created_at: string;
};
