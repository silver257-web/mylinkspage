-- mylinkspage schema
create extension if not exists citext;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username citext not null unique check (username::text ~ '^[a-z0-9_]{3,30}$'),
  display_name text,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  url text not null check (url ~ '^https?://'),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index links_profile_idx on public.links(profile_id, sort_order);

alter table public.profiles enable row level security;
alter table public.links enable row level security;

create policy "profiles public read" on public.profiles for select using (true);
create policy "profiles owner insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles owner update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles owner delete" on public.profiles for delete using (auth.uid() = id);

create policy "links public read" on public.links for select using (true);
create policy "links owner insert" on public.links for insert with check (auth.uid() = profile_id);
create policy "links owner update" on public.links for update using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
create policy "links owner delete" on public.links for delete using (auth.uid() = profile_id);

-- Create profile automatically at signup from username metadata.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare u text := lower(coalesce(new.raw_user_meta_data->>'username',''));
begin
  if u = '' then return new; end if;
  if u in ('admin','login','signup','api','auth','dashboard','settings','about','help','support','mylinkspage','www','null','undefined','profile','links','home','index') then
    raise exception 'username reserved';
  end if;
  insert into public.profiles (id, username, display_name) values (new.id, u, u);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Avatar storage
insert into storage.buckets (id, name, public) values ('avatars','avatars',true)
  on conflict (id) do nothing;

create policy "avatars public read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars owner insert" on storage.objects for insert
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner update" on storage.objects for update
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner delete" on storage.objects for delete
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
