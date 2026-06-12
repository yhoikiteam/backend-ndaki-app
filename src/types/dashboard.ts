export interface User {
  id: string;
  full_name: string;
  email: string;
  role: string;
  grade: string;
  verified: boolean;
  created_at: string;
  status: string;
}

export interface Mountain {
  id: string;
  code: string;
  name: string;
  slug: string;
  image_url: string;
  elevation: number;
  province: string;
  hiking_status: string;
  is_active: boolean;
}

export interface Transaction {
  id: string;
  reference: string;
  amount: number;
  type: string;
  payment_method: string;
  status: string;
  paid_at: string | null;
  created_at: string;
  user_email: string;
  trip_title: string;
  callback_payload: any;
}

export interface Climber {
  id: string;
  user_id: string;
  full_name: string;
  team_name: string;
  lat: number;
  lng: number;
  altitude: number;
  battery: number;
  heartrate: number;
  status: string;
  last_seen: string;
}

export interface SosAlert {
  id: string;
  user_id: string;
  full_name: string;
  team_name: string;
  latitude: number;
  longitude: number;
  altitude: number;
  message: string;
  status: string;
  created_at: string;
}
