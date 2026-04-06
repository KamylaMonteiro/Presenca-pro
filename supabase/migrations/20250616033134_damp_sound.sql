/*
  # Add deleted_with_churn status

  1. Changes
    - Update status constraint to include deleted_with_churn
    - This allows tracking churn while removing students from active lists

  2. Security
    - Maintain existing RLS policies
*/

-- Update status check constraint to include deleted_with_churn
ALTER TABLE students DROP CONSTRAINT IF EXISTS students_status_check;
ALTER TABLE students ADD CONSTRAINT students_status_check 
  CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text, 'deleted_no_churn'::text, 'deleted_with_churn'::text]));

-- Add index for the new status
CREATE INDEX IF NOT EXISTS idx_students_status_churn ON students(status) WHERE status = 'deleted_with_churn';