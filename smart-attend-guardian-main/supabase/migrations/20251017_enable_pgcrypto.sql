-- Ensure UUID generation functions are available for role tables
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Optional: also enable uuid-ossp for compatibility
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";