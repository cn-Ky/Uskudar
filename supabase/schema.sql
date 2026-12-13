-- Üsküdar veritabanı şeması. Supabase > SQL Editor içine yapıştırıp bir kez çalıştır.

create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default 'Adsız tasarım' check (char_length(name) <= 200),
  width int not null check (width between 16 and 8000),
  height int not null check (height between 16 and 8000),
  doc jsonb not null,
  is_public boolean not null default false,
  share_token uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint doc_size check (pg_column_size(doc) < 5000000)
);
create index if not exists designs_owner_idx on public.designs (owner_id, updated_at desc);

create table if not exists public.design_versions (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  label text not null default '',
  doc jsonb not null,
  width int not null,
  height int not null,
  created_at timestamptz not null default now()
);
create index if not exists versions_design_idx on public.design_versions (design_id, created_at desc);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists designs_touch on public.designs;
create trigger designs_touch before update on public.designs for each row execute function public.touch_updated_at();

-- Tablo yetkileri. RLS tek başına yetmez: rolün tabloya erişim hakkı da olmalı.
-- Bu satırlar yoksa "permission denied for table designs" (403) hatası alırsın.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.designs to authenticated;
grant select, insert, update, delete on public.design_versions to authenticated;

-- Satır düzeyi güvenlik: herkes yalnızca kendi verisine erişir
alter table public.designs enable row level security;
alter table public.design_versions enable row level security;

drop policy if exists "kendi tasarımları" on public.designs;
create policy "kendi tasarımları" on public.designs for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

drop policy if exists "kendi sürümleri" on public.design_versions;
create policy "kendi sürümleri" on public.design_versions for all to authenticated
  using (exists (select 1 from public.designs d where d.id = design_id and d.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.designs d where d.id = design_id and d.owner_id = (select auth.uid())));

-- Paylaşım: yalnızca bağlantıdaki anahtarı bilen ve paylaşımı açık tasarım okunabilir.
-- Tabloya genel okuma izni verilmez, böylece paylaşılan tasarımlar listelenemez.
create or replace function public.get_shared_design(token uuid)
returns setof public.designs language sql security definer set search_path = '' stable as $$
  select * from public.designs where share_token = token and is_public
$$;
grant execute on function public.get_shared_design(uuid) to anon, authenticated;

-- Görsel depolama. Kova herkese açıktır (paylaşılan tasarımlar görselleri gösterebilsin);
-- dosya adları tahmin edilemez, listeleme/yükleme/silme yalnızca klasör sahibine açıktır.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('assets', 'assets', true, 15728640, array['image/png','image/jpeg','image/webp','image/gif','image/svg+xml'])
on conflict (id) do nothing;

drop policy if exists "kendi klasörünü gör" on storage.objects;
create policy "kendi klasörünü gör" on storage.objects for select to authenticated
  using (bucket_id = 'assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "kendi klasörüne yükle" on storage.objects;
create policy "kendi klasörüne yükle" on storage.objects for insert to authenticated
  with check (bucket_id = 'assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "kendi dosyasını sil" on storage.objects;
create policy "kendi dosyasını sil" on storage.objects for delete to authenticated
  using (bucket_id = 'assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
