/*
  # Add theme preference to users table

  1. Changes
    - Add `theme_preference` column to users table
    - Set default value as 'system' to respect user's system preference
    - Add constraint to ensure only valid theme values

  2. Security
    - No changes to RLS policies needed as users can only update their own data
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'theme_preference'
  ) THEN
    ALTER TABLE users ADD COLUMN theme_preference text DEFAULT 'system' CHECK (theme_preference IN ('light', 'dark', 'system'));
  END IF;
END $$;