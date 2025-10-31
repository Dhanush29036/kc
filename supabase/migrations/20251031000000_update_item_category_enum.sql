-- Update item_category enum to include food-specific categories
-- Drop the old enum and recreate with new values

-- First, alter the table to use text temporarily
ALTER TABLE public.donations ALTER COLUMN item_category TYPE TEXT;

-- Drop the old enum type
DROP TYPE IF EXISTS item_category;

-- Create new enum with food-specific categories
CREATE TYPE item_category AS ENUM (
  'produce',
  'prepared_meals', 
  'dairy',
  'baked_goods',
  'canned_goods',
  'clothes',
  'books',
  'electronics',
  'other'
);

-- Convert the column back to the new enum type
ALTER TABLE public.donations 
  ALTER COLUMN item_category TYPE item_category 
  USING item_category::item_category;
