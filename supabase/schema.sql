create table if not exists public.weather_cache (
    city text primary key
        check (city in (
            'brampton',
            'mississauga',
            'toronto',
            'vaughan',
            'oakville',
            'milton'
        )),

    forecast_data jsonb not null
        check (jsonb_typeof(forecast_data) = 'object'),

    fetched_at timestamptz not null default now(),

    expires_at timestamptz not null,

    check (expires_at > fetched_at)
);

create table if not exists public.showings (
    id uuid primary key default gen_random_uuid(),

    city text not null
        check (city in (
            'brampton',
            'mississauga',
            'toronto',
            'vaughan',
            'oakville',
            'milton'
        )),

    property_address text not null
        check (
            char_length(trim(property_address))
            between 5 and 250
        ),

    agent_name text not null
        check (
            char_length(trim(agent_name))
            between 2 and 100
        ),

    showing_date date not null,

    start_time time not null,

    end_time time not null,

    booked_score integer not null
        check (booked_score between 0 and 100),

    booked_forecast jsonb not null
        check (jsonb_typeof(booked_forecast) = 'object'),

    created_at timestamptz not null default now(),

    check (
        start_time in (
            time '10:00',
            time '12:00',
            time '14:00',
            time '16:00'
        )
    ),

    check (
        end_time = start_time + interval '2 hours'
    )
);

create index if not exists showings_date_time_idx
on public.showings(showing_date, start_time);

create index if not exists showings_city_idx
on public.showings(city);

alter table public.weather_cache
enable row level security;

alter table public.showings
enable row level security;

revoke all on table public.weather_cache
from anon, authenticated;

revoke all on table public.showings
from anon, authenticated;

grant usage on schema public to service_role;

grant select, insert, update
on table public.weather_cache
to service_role;

grant select, insert
on table public.showings
to service_role;

-- Remove unnecessary database privileges
revoke references, trigger, truncate
on table public.showings
from service_role;

revoke references, trigger, truncate
on table public.weather_cache
from service_role;
