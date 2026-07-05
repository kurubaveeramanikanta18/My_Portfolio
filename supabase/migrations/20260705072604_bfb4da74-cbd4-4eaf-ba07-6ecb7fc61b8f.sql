
ALTER TABLE public.messages
  ADD COLUMN IF NOT EXISTS replied boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS replied_at timestamptz,
  ADD COLUMN IF NOT EXISTS reply_history jsonb NOT NULL DEFAULT '[]'::jsonb;
