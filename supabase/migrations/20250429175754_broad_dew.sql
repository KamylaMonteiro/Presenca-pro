/*
  # Add churn tracking

  1. Changes
    - Add churn tracking to students table
    - Update status constraints
    - Add indexes for performance

  2. Security
    - Maintain existing RLS policies
*/

-- Add churn field to students table
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'students' AND column_name = 'churn'
  ) THEN
    ALTER TABLE students ADD COLUMN churn boolean DEFAULT true;
  END IF;
END $$;

-- Update status check constraint
ALTER TABLE students DROP CONSTRAINT IF EXISTS students_status_check;
ALTER TABLE students ADD CONSTRAINT students_status_check 
  CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text, 'deleted_no_churn'::text]));

-- Add index for status and churn fields
CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
CREATE INDEX IF NOT EXISTS idx_students_churn ON students(churn);

-- Add function to calculate churn rate
CREATE OR REPLACE FUNCTION calculate_churn_rate(
  start_date date,
  end_date date,
  class_id uuid DEFAULT NULL
)
RETURNS TABLE (
  period text,
  churn_rate numeric,
  retention_rate numeric
) AS $$
BEGIN
  RETURN QUERY
  WITH periods AS (
    SELECT
      to_char(date_trunc('month', d), 'YYYY-MM') as period,
      date_trunc('month', d) as start_of_period,
      date_trunc('month', d) + interval '1 month' - interval '1 day' as end_of_period
    FROM generate_series(
      date_trunc('month', start_date::date),
      date_trunc('month', end_date::date),
      '1 month'::interval
    ) d
  ),
  metrics AS (
    SELECT
      p.period,
      COUNT(DISTINCT CASE 
        WHEN s.status IN ('inactive', 'deleted_no_churn') AND s.churn = true 
        AND s.termination_date BETWEEN p.start_of_period AND p.end_of_period 
        THEN s.id 
      END)::numeric as churned_students,
      COUNT(DISTINCT CASE 
        WHEN s.status = 'active' OR 
          (s.termination_date IS NULL OR s.termination_date > p.end_of_period)
        THEN s.id 
      END)::numeric as active_students
    FROM periods p
    LEFT JOIN students s ON 
      (class_id IS NULL OR s.class_id = class_id)
      AND s.created_at <= p.end_of_period
    GROUP BY p.period
  )
  SELECT
    m.period,
    CASE 
      WHEN (m.active_students + m.churned_students) = 0 THEN 0
      ELSE ROUND((m.churned_students / (m.active_students + m.churned_students) * 100)::numeric, 2)
    END as churn_rate,
    CASE 
      WHEN (m.active_students + m.churned_students) = 0 THEN 0
      ELSE ROUND((m.active_students / (m.active_students + m.churned_students) * 100)::numeric, 2)
    END as retention_rate
  FROM metrics m
  ORDER BY m.period;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;