-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.downtime_entries (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  shift_log_id uuid NOT NULL,
  category USER-DEFINED NOT NULL,
  minutes integer NOT NULL CHECK (minutes > 0),
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT downtime_entries_pkey PRIMARY KEY (id),
  CONSTRAINT downtime_entries_shift_log_id_fkey FOREIGN KEY (shift_log_id) REFERENCES public.shift_logs(id)
);
CREATE TABLE public.machine_pn_capacity (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  machine_id uuid NOT NULL,
  part_number_id uuid NOT NULL,
  target_qty_per_8h integer NOT NULL CHECK (target_qty_per_8h > 0),
  cycle_time_sec numeric DEFAULT (28800.0 / (target_qty_per_8h)::numeric),
  valid_from date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT machine_pn_capacity_pkey PRIMARY KEY (id),
  CONSTRAINT machine_pn_capacity_machine_id_fkey FOREIGN KEY (machine_id) REFERENCES public.machines(id),
  CONSTRAINT machine_pn_capacity_part_number_id_fkey FOREIGN KEY (part_number_id) REFERENCES public.part_numbers(id)
);
CREATE TABLE public.machines (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  location text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT machines_pkey PRIMARY KEY (id)
);
CREATE TABLE public.part_numbers (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  description text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT part_numbers_pkey PRIMARY KEY (id)
);
CREATE TABLE public.production_entries (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  shift_log_id uuid NOT NULL,
  part_number_id uuid NOT NULL,
  qty_produced integer NOT NULL CHECK (qty_produced >= 0),
  qty_rejected integer NOT NULL DEFAULT 0 CHECK (qty_rejected >= 0),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT production_entries_pkey PRIMARY KEY (id),
  CONSTRAINT production_entries_shift_log_id_fkey FOREIGN KEY (shift_log_id) REFERENCES public.shift_logs(id),
  CONSTRAINT production_entries_part_number_id_fkey FOREIGN KEY (part_number_id) REFERENCES public.part_numbers(id)
);
CREATE TABLE public.shift_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  machine_id uuid NOT NULL,
  shift_id integer NOT NULL,
  log_date date NOT NULL,
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT shift_logs_pkey PRIMARY KEY (id),
  CONSTRAINT shift_logs_machine_id_fkey FOREIGN KEY (machine_id) REFERENCES public.machines(id),
  CONSTRAINT shift_logs_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.shifts(id)
);
CREATE TABLE public.shifts (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  name text NOT NULL UNIQUE,
  start_time time without time zone NOT NULL,
  end_time time without time zone NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  CONSTRAINT shifts_pkey PRIMARY KEY (id)
);