-- ============================================
-- SCRIPTS SQL - TABELAS FALTANTES
-- EJAcomCuidado - Banco de Dados Supabase
-- ============================================

-- ============================================
-- 1. TABELA: password_reset_tokens
-- Descrição: Armazena tokens de recuperação de senha
-- ============================================

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_expires_at ON password_reset_tokens(expires_at);

-- Comentários
COMMENT ON TABLE password_reset_tokens IS 'Tokens de recuperação de senha com expiração';
COMMENT ON COLUMN password_reset_tokens.token IS 'JWT token para reset de senha';
COMMENT ON COLUMN password_reset_tokens.expires_at IS 'Data/hora de expiração do token (1 hora)';
COMMENT ON COLUMN password_reset_tokens.used IS 'Indica se o token já foi utilizado';


-- ============================================
-- 2. TABELA: qa_questions
-- Descrição: Perguntas do sistema de Q&A
-- ============================================

CREATE TABLE IF NOT EXISTS qa_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'Geral',
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'closed')),
  views INTEGER DEFAULT 0,
  answers_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_qa_questions_user_id ON qa_questions(user_id);
CREATE INDEX idx_qa_questions_category ON qa_questions(category);
CREATE INDEX idx_qa_questions_status ON qa_questions(status);
CREATE INDEX idx_qa_questions_created_at ON qa_questions(created_at DESC);

-- Comentários
COMMENT ON TABLE qa_questions IS 'Perguntas do sistema de Q&A';
COMMENT ON COLUMN qa_questions.status IS 'Status: open (aberta), resolved (resolvida), closed (fechada)';
COMMENT ON COLUMN qa_questions.answers_count IS 'Contador de respostas (atualizado automaticamente)';


-- ============================================
-- 3. TABELA: qa_answers
-- Descrição: Respostas para perguntas do Q&A
-- ============================================

CREATE TABLE IF NOT EXISTS qa_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES qa_questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_accepted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_qa_answers_question_id ON qa_answers(question_id);
CREATE INDEX idx_qa_answers_user_id ON qa_answers(user_id);
CREATE INDEX idx_qa_answers_is_accepted ON qa_answers(is_accepted);
CREATE INDEX idx_qa_answers_created_at ON qa_answers(created_at ASC);

-- Constraint: apenas uma resposta aceita por pergunta
CREATE UNIQUE INDEX idx_qa_answers_one_accepted_per_question 
ON qa_answers(question_id) 
WHERE is_accepted = true;

-- Comentários
COMMENT ON TABLE qa_answers IS 'Respostas para perguntas do sistema Q&A';
COMMENT ON COLUMN qa_answers.is_accepted IS 'Indica se a resposta foi aceita pelo autor da pergunta';


-- ============================================
-- 4. TABELA: redeeja_posts
-- Descrição: Posts da rede social RedeEja
-- ============================================

CREATE TABLE IF NOT EXISTS redeeja_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  community_id UUID REFERENCES redeeja_communities(id) ON DELETE SET NULL,
  media_type TEXT DEFAULT 'text' CHECK (media_type IN ('text', 'image', 'video', 'link')),
  media_url TEXT,
  likes INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_redeeja_posts_user_id ON redeeja_posts(user_id);
CREATE INDEX idx_redeeja_posts_community_id ON redeeja_posts(community_id);
CREATE INDEX idx_redeeja_posts_created_at ON redeeja_posts(created_at DESC);

-- Comentários
COMMENT ON TABLE redeeja_posts IS 'Posts da rede social RedeEja';
COMMENT ON COLUMN redeeja_posts.media_type IS 'Tipo de mídia: text, image, video, link';


-- ============================================
-- 5. TABELA: redeeja_communities
-- Descrição: Comunidades da RedeEja
-- ============================================

CREATE TABLE IF NOT EXISTS redeeja_communities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  icon TEXT DEFAULT '📚',
  creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  members_count INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_redeeja_communities_creator_id ON redeeja_communities(creator_id);
CREATE INDEX idx_redeeja_communities_category ON redeeja_communities(category);
CREATE INDEX idx_redeeja_communities_members_count ON redeeja_communities(members_count DESC);

-- Comentários
COMMENT ON TABLE redeeja_communities IS 'Comunidades da rede social RedeEja';
COMMENT ON COLUMN redeeja_communities.members_count IS 'Contador de membros da comunidade';


-- ============================================
-- 6. TABELA: course_enrollments
-- Descrição: Matrículas de usuários em cursos
-- ============================================

CREATE TABLE IF NOT EXISTS course_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  completed BOOLEAN DEFAULT false,
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, course_id)
);

-- Índices para performance
CREATE INDEX idx_course_enrollments_user_id ON course_enrollments(user_id);
CREATE INDEX idx_course_enrollments_course_id ON course_enrollments(course_id);
CREATE INDEX idx_course_enrollments_completed ON course_enrollments(completed);

-- Comentários
COMMENT ON TABLE course_enrollments IS 'Matrículas de usuários em cursos';
COMMENT ON COLUMN course_enrollments.progress IS 'Progresso do curso (0-100%)';
COMMENT ON COLUMN course_enrollments.completed IS 'Indica se o curso foi concluído';


-- ============================================
-- 7. TABELA: course_modules
-- Descrição: Módulos/aulas dos cursos
-- ============================================

CREATE TABLE IF NOT EXISTS course_modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  video_url TEXT,
  duration INTEGER, -- em minutos
  "order" INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_course_modules_course_id ON course_modules(course_id);
CREATE INDEX idx_course_modules_order ON course_modules("order" ASC);

-- Comentários
COMMENT ON TABLE course_modules IS 'Módulos e aulas dos cursos';
COMMENT ON COLUMN course_modules.duration IS 'Duração em minutos';
COMMENT ON COLUMN course_modules."order" IS 'Ordem de exibição do módulo';


-- ============================================
-- TRIGGERS E FUNÇÕES
-- ============================================

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger em tabelas relevantes
DROP TRIGGER IF EXISTS update_qa_questions_updated_at ON qa_questions;
CREATE TRIGGER update_qa_questions_updated_at
    BEFORE UPDATE ON qa_questions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_redeeja_posts_updated_at ON redeeja_posts;
CREATE TRIGGER update_redeeja_posts_updated_at
    BEFORE UPDATE ON redeeja_posts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();


-- ============================================
-- POLÍTICAS RLS (Row Level Security)
-- Opcional: Habilitar para segurança adicional
-- ============================================

-- Exemplo para qa_questions (descomente se quiser usar RLS)
-- ALTER TABLE qa_questions ENABLE ROW LEVEL SECURITY;
-- 
-- CREATE POLICY "Todos podem ler perguntas" ON qa_questions
--   FOR SELECT USING (true);
-- 
-- CREATE POLICY "Usuários autenticados podem criar perguntas" ON qa_questions
--   FOR INSERT WITH CHECK (auth.uid() = user_id);
-- 
-- CREATE POLICY "Apenas autores podem atualizar suas perguntas" ON qa_questions
--   FOR UPDATE USING (auth.uid() = user_id);


-- ============================================
-- VERIFICAÇÃO DE INTEGRIDADE
-- ============================================

-- Verificar se todas as tabelas foram criadas
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'password_reset_tokens') THEN
        RAISE EXCEPTION 'Tabela password_reset_tokens não foi criada';
    END IF;
    
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'qa_questions') THEN
        RAISE EXCEPTION 'Tabela qa_questions não foi criada';
    END IF;
    
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'qa_answers') THEN
        RAISE EXCEPTION 'Tabela qa_answers não foi criada';
    END IF;
    
    RAISE NOTICE 'Todas as tabelas foram criadas com sucesso!';
END $$;
