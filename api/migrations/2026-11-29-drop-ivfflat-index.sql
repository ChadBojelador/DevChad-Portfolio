-- Run once in the Supabase SQL editor on an existing database.
--
-- The ivfflat index was built for large tables. On a knowledge base of a few
-- dozen rows it can return fewer matches than exist (each query only probes
-- one of 50 lists, and the lists were trained on an empty or tiny table).
-- An exact scan over this many rows takes well under a millisecond.
-- Add an HNSW index only if the table grows past roughly 10,000 rows.
drop index if exists public.portfolio_knowledge_embedding_idx;
