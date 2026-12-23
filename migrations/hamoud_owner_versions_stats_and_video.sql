create table portfolio_private.snapshots(rev bigint primary key, saved timestamptz default now(), payload jsonb not null);
create table portfolio_private.owner_draft(id int primary key check(id=1),base bigint,payload jsonb,saved timestamptz default now());
create table portfolio_private.named_links(tag text primary key, label text, path text, created timestamptz default now());
revoke all on portfolio_private.snapshots,portfolio_private.owner_draft,portfolio_private.named_links from public,anon,authenticated;
create function portfolio_private.snapshot_save() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into portfolio_private.snapshots(rev,payload) values(old.revision,old.data) on conflict do nothing;
 return new;
end $$;
create trigger snapshot_save before update on public.portfolio_content for each row execute function portfolio_private.snapshot_save();
create function public.owner_portfolio(op text, args jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare since date := (now() at time zone 'Africa/Cairo')::date - 6;
begin
 if public.is_portfolio_admin() is not true then raise insufficient_privilege; end if;
 case op
 when 'save' then
 if (args->>'base')::bigint is distinct from (select revision from public.portfolio_content where id=1) then raise exception 'stale draft';end if;
 insert into portfolio_private.owner_draft values(1,(args->>'base')::bigint,args->'data',now()) on conflict(id) do update set payload=excluded.payload,base=excluded.base,saved=now();
 return 'true';
 when 'list' then return jsonb_build_object('history',(select jsonb_agg(jsonb_build_object('rev',rev,'saved',saved) order by rev desc) from portfolio_private.snapshots),'draft',(select jsonb_build_object('base',base,'saved',saved) from portfolio_private.owner_draft));
 when 'load' then
 if args ? 'rev' then return (select payload from portfolio_private.snapshots where rev=(args->>'rev')::bigint); end if;
 return (select payload from portfolio_private.owner_draft);
 when 'name' then
 if args->>'tag' ~ '^[0-9a-f]{12}$' and left(args->>'path',2)='/?' and length(args->>'label') between 1 and 90 then
 insert into portfolio_private.named_links values(args->>'tag',args->>'label',args->>'path',now());return 'true';end if;
 raise exception 'Invalid link';
 when 'stats' then return jsonb_build_object(
 'visits',(select count(*) from portfolio_metrics.visits where day>=since),
 'seconds',(select coalesce(sum(seconds_active),0) from portfolio_metrics.visits where day>=since),
 'projects',(select jsonb_agg(x) from (select project,sum(opens) as total from portfolio_metrics.projects where day>=since group by project order by total desc) x),
 'links',(select jsonb_agg(x) from (select l.label,l.path,coalesce(sum(v.opens),0) as total from portfolio_private.named_links l left join portfolio_metrics.link_views v on l.tag=v.code and v.day>=since group by l.tag order by l.created desc) x));
 else raise exception 'Invalid operation';
 end case;
end $$;
revoke execute on function public.owner_portfolio(text,jsonb) from public,anon;
grant execute on function public.owner_portfolio(text,jsonb) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('hamoud-videos','hamoud-videos',true,52428800,array['video/mp4','video/webm']);
create policy hamoud_video_insert on storage.objects for insert to authenticated with check (bucket_id='hamoud-videos' and (select public.is_portfolio_admin()) and name ~ '^[a-f0-9-]+\.(mp4|webm)$');
