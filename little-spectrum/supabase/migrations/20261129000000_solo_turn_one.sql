-- Allow solo creators to start Turn 1 of non-prediction games and auto-enroll joining friends.
alter table public.sessions
  add column if not exists open_to_join boolean not null default false;

create or replace function public.create_session(
  p_user uuid, p_garden uuid, p_game text, p_participants uuid[], p_prompt jsonb,
  p_secret jsonb, p_clue_giver uuid, p_predictions jsonb
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_session uuid;
  v_member_count int;
  v_participant uuid;
  v_participant_count int;
  v_min_participants int;
begin
  if not exists (select 1 from public.memberships where garden_id = p_garden and user_id = p_user) then
    raise exception 'not_member';
  end if;
  v_participant_count := array_length(p_participants, 1);
  v_min_participants := case when p_game = 'true-colors' then 2 else 1 end;
  if v_participant_count is null or v_participant_count < v_min_participants then
    raise exception 'too_few_participants';
  end if;
  if not (p_user = any (p_participants)) then
    raise exception 'creator_not_participant';
  end if;
  select count(*) into v_member_count
  from public.memberships where garden_id = p_garden and user_id = any (p_participants);
  if v_member_count <> v_participant_count
     or v_member_count <> (select count(distinct u) from unnest(p_participants) u) then
    raise exception 'participants_not_members';
  end if;
  insert into public.sessions (garden_id, game, created_by, clue_giver_id, prompt, open_to_join)
  values (p_garden, p_game, p_user, p_clue_giver, p_prompt, v_participant_count = 1)
  returning id into v_session;
  foreach v_participant in array p_participants loop
    insert into public.session_participants (session_id, user_id, predicts_user_id)
    values (v_session, v_participant, nullif(p_predictions ->> v_participant::text, '')::uuid);
  end loop;
  if p_secret is not null then
    insert into public.session_secrets (session_id, payload) values (v_session, p_secret);
  end if;
  return v_session;
end;
$$;

create or replace function public.join_garden(p_user uuid, p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_inv public.invitations%rowtype;
  v_garden public.gardens%rowtype;
  v_count int;
  v_enrolled_session uuid;
begin
  select * into v_inv from public.invitations where token = p_token;
  if not found or v_inv.revoked_at is not null then
    return jsonb_build_object('status', 'invalid');
  end if;
  select * into v_garden from public.gardens where id = v_inv.garden_id for update;
  if exists (select 1 from public.memberships where garden_id = v_garden.id and user_id = p_user) then
    return jsonb_build_object('status', 'member', 'garden_id', v_garden.id);
  end if;
  select count(*) into v_count from public.memberships where garden_id = v_garden.id;
  if v_count >= v_garden.capacity then
    return jsonb_build_object('status', 'full', 'garden_id', v_garden.id);
  end if;
  insert into public.memberships (garden_id, user_id, role) values (v_garden.id, p_user, 'member');

  -- Auto-enroll the new member into any active solo Turn-1 sessions waiting for friends.
  insert into public.session_participants (session_id, user_id)
  select s.id, p_user
  from public.sessions s
  where s.garden_id = v_garden.id
    and s.status = 'active'
    and s.open_to_join = true
  on conflict (session_id, user_id) do nothing;

  select s.id into v_enrolled_session
  from public.sessions s
  where s.garden_id = v_garden.id
    and s.status = 'active'
    and s.open_to_join = true
  order by s.created_at desc
  limit 1;

  return jsonb_build_object('status', 'joined', 'garden_id', v_garden.id, 'session_id', v_enrolled_session);
end;
$$;

revoke all on function public.join_garden(uuid, text) from public, anon, authenticated;
revoke all on function public.create_session(uuid, uuid, text, uuid[], jsonb, jsonb, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.join_garden(uuid, text) to service_role;
grant execute on function public.create_session(uuid, uuid, text, uuid[], jsonb, jsonb, uuid, jsonb) to service_role;
