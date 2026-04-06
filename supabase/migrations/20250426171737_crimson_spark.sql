-- 1. VERIFICAR A CONSTRAINT ATUAL DE TELEFONE
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'students'::regclass 
AND conname LIKE '%phone%';

-- 2. REMOVER A CONSTRAINT PROBLEMÁTICA (SE NECESSÁRIO)
ALTER TABLE students DROP CONSTRAINT IF EXISTS students_phone_format;

-- 3. CRIAR UMA NOVA CONSTRAINT MAIS FLEXÍVEL (OPCIONAL - REMOVA SE QUISER TOTAL LIBERDADE)
-- Esta constraint permite qualquer valor não nulo ou nulo, sem restrição de formato
ALTER TABLE students ADD CONSTRAINT students_phone_format 
CHECK (phone IS NULL OR phone != '');

-- 4. VERIFICAR DADOS EXISTENTES QUE PODEM ESTAR CAUSANDO PROBLEMA
SELECT id, name, phone, length(phone) as phone_length
FROM students 
WHERE phone IS NOT NULL 
AND phone != '';

-- 5. CORRIGIR DADOS EXISTENTES COM TELEFONES PROBLEMÁTICOS (SE NECESSÁRIO)
UPDATE students 
SET phone = NULL 
WHERE phone = '' OR phone ~ '^[[:space:]]*$';

-- 6. ADICIONAR ÍNDICE PARA MELHOR PERFORMANCE (OPCIONAL)
CREATE INDEX IF NOT EXISTS idx_students_phone ON students(phone) WHERE phone IS NOT NULL;

-- 7. VERIFICAR ESTRUTURA FINAL DA TABELA
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'students' 
AND table_schema = 'public'
ORDER BY ordinal_position;