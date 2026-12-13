-- Şemayı zaten kurduysan ve "permission denied for table designs" hatası alıyorsan
-- yalnızca bunu SQL Editor'da bir kez çalıştır.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.designs to authenticated;
grant select, insert, update, delete on public.design_versions to authenticated;
grant execute on function public.get_shared_design(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
