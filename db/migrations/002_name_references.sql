-- Booking references are now built from the client's first name, e.g. SKY-Amahle.
-- The app sends the name-based reference; if it is already taken, the database adds a number
-- (SKY-Amahle2, SKY-Amahle3, ...). Matching ignores upper/lower case.
create unique index bookings_code_ci on bookings (lower(code));

create or replace function web_create_booking(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  r bookings;
  base text := p->>'code';
  cand text := base;
  n int := 1;
begin
  perform release_expired_holds();
  while exists (select 1 from bookings where lower(code) = lower(cand)) loop
    n := n + 1;
    cand := base || n::text;
  end loop;

  insert into bookings (id, code, token, date, start_min, minutes, service_slugs, service_names, total, deposit,
                        name, phone, email, notes, designs, status, blocking, hold_until)
  values (p->>'id', cand, p->>'token', (p->>'date')::date, (p->>'start_min')::int, (p->>'minutes')::int,
          array(select jsonb_array_elements_text(p->'serviceSlugs')),
          array(select jsonb_array_elements_text(p->'serviceNames')),
          (p->>'total')::int, (p->>'deposit')::int,
          p->>'name', p->>'phone', p->>'email', coalesce(p->>'notes', ''),
          array(select jsonb_array_elements_text(coalesce(p->'designs', '[]'::jsonb))),
          'awaiting_deposit', true, now() + make_interval(mins => (p->>'holdMinutes')::int))
  returning * into r;
  return booking_to_json(r);
exception when exclusion_violation then
  return null;
end $$;
