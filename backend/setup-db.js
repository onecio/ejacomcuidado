const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = 'https://swwrazxxgfnqfqlhtzgv.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3d3Jhenh4Z2ZucWZxbGh0emd2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzMxODk1NywiZXhwIjoyMDc4ODk0OTU3fQ.dt1WqlFDUEZ_lEqlIlHp4gdzEqVmsI9pdf4kMdH0RzY';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function executeSQLFile() {
  try {
    console.log('📂 Lendo arquivo schema.sql...');
    const schemaPath = path.join(__dirname, '..', 'supabase', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('🚀 Executando SQL no Supabase...');
    console.log('⚠️  Nota: O Supabase JS client não suporta execução direta de SQL.');
    console.log('');
    console.log('📋 INSTRUÇÕES PARA EXECUTAR O SCHEMA:');
    console.log('');
    console.log('1. Acesse: https://supabase.com/dashboard/project/swwrazxxgfnqfqlhtzgv/sql/new');
    console.log('2. Cole o conteúdo do arquivo supabase/schema.sql');
    console.log('3. Clique em "RUN" ou pressione Ctrl+Enter');
    console.log('');
    console.log('✅ O usuário admin será criado com:');
    console.log('   Email: admin@ejacomcuidado.com');
    console.log('   Senha: admin');
    console.log('');
    console.log('💡 Alternativamente, você pode criar o usuário admin manualmente:');
    console.log('');
    console.log('SQL:');
    console.log('----');
    console.log(`INSERT INTO users (email, password_hash, full_name, is_admin, first_login, email_verified, profile_completed, onboarding_completed)
VALUES ('admin@ejacomcuidado.com', crypt('admin', gen_salt('bf')), 'Administrador', TRUE, FALSE, TRUE, TRUE, TRUE)
ON CONFLICT (email) DO UPDATE SET 
  password_hash = EXCLUDED.password_hash,
  is_admin = TRUE,
  profile_completed = TRUE,
  onboarding_completed = TRUE;`);
    console.log('----');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

executeSQLFile();
