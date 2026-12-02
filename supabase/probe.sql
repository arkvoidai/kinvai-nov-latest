select table_name, column_name, data_type, is_nullable from information_schema.columns where table_schema='public' order by table_name, ordinal_position;
select p.proname, pg_get_function_arguments(p.oid) as args, pg_get_function_result(p.oid) as result from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' order by 1;
select tablename, policyname, cmd, roles from pg_policies where schemaname='public' order by 1,2;
select id, public, file_size_limit from storage.buckets;
select count(*) filter (where status='published') as published, count(*) as total from public.products;
