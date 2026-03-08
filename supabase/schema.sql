create table if not exists sellers (
  id text primary key,
  name text not null,
  shop_name text not null,
  trust_badge text not null,
  shipment_sla_hours integer not null,
  avatar_label text not null,
  city text not null,
  rating numeric(2,1) not null,
  followers integer not null,
  repeat_buyer_rate integer not null,
  response_minutes integer not null,
  verification_status text not null
);

create table if not exists buyers (
  id text primary key,
  name text not null,
  city text not null,
  purchase_count integer not null
);

create table if not exists live_sessions (
  id text primary key,
  seller_id text not null references sellers(id),
  title text not null,
  featured_category text not null,
  trust_highlight text not null,
  starts_at timestamptz not null,
  viewers integer not null,
  reservation_count integer not null,
  status text not null,
  popularity_score integer not null,
  offer_mode text not null,
  response_time_text text not null,
  description text not null
);

create table if not exists listings (
  id text primary key,
  seller_id text not null references sellers(id),
  live_session_id text references live_sessions(id),
  title text not null,
  category text not null,
  condition_rank text not null,
  condition_summary text not null,
  price_yen integer not null,
  ask_price_yen integer not null,
  floor_price_yen integer not null,
  watchers integer not null,
  shipping_policy text not null,
  status text not null,
  appraisal_available boolean not null,
  featured boolean not null,
  description text not null,
  notes text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists transactions (
  id text primary key,
  listing_id text not null references listings(id),
  buyer_id text not null references buyers(id),
  seller_id text not null references sellers(id),
  amount_yen integer not null,
  status text not null,
  shipment_status text not null,
  appraisal_status text not null,
  dispute_status text not null,
  priority text not null,
  inquiry_count integer not null,
  shipment_tracking_number text,
  note text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  due_at timestamptz not null
);
