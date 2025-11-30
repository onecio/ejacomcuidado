-- ==========================================
-- PLATAFORMA EJACOMCUIDADO
-- Script SQL para Supabase
-- ==========================================

-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==========================================
-- TABELA DE USUÁRIOS
-- ==========================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  google_id VARCHAR(255) UNIQUE,
  full_name VARCHAR(255),
  birth_date DATE,
  age INTEGER,
  gender VARCHAR(50),
  gender_other VARCHAR(100),
  profile_picture TEXT,
  eja_start_date DATE,
  eja_years INTEGER,
  eja_months INTEGER,
  area_discipline VARCHAR(255),
  work_shifts TEXT[],
  weekly_hours INTEGER,
  avg_students_per_class INTEGER,
  daily_commute_time INTEGER,
  school_type VARCHAR(50),
  state VARCHAR(2),
  city VARCHAR(255),
  receives_minimum_wage BOOLEAN,
  bio TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  first_login BOOLEAN DEFAULT TRUE,
  profile_completed BOOLEAN DEFAULT FALSE,
  email_verified BOOLEAN DEFAULT FALSE,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- TABELA DE ANAMNESE
-- ==========================================
CREATE TABLE anamnesis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Saúde Física
  physical_fatigue INTEGER CHECK (physical_fatigue BETWEEN 0 AND 10),
  physical_pain JSONB,
  appetite_changes TEXT,
  sleep_quality INTEGER CHECK (sleep_quality BETWEEN 0 AND 10),
  physical_diagnosis TEXT,
  
  -- Saúde Mental
  concentration_level INTEGER CHECK (concentration_level BETWEEN 0 AND 10),
  motivation_level INTEGER CHECK (motivation_level BETWEEN 0 AND 10),
  anxiety_attacks BOOLEAN,
  stress_level INTEGER CHECK (stress_level BETWEEN 0 AND 10),
  
  -- Saúde Emocional
  emotional_exhaustion INTEGER CHECK (emotional_exhaustion BETWEEN 0 AND 10),
  irritability_level INTEGER CHECK (irritability_level BETWEEN 0 AND 10),
  crying_episodes BOOLEAN,
  teaching_pleasure INTEGER CHECK (teaching_pleasure BETWEEN 0 AND 10),
  
  -- Saúde Social
  colleague_support INTEGER CHECK (colleague_support BETWEEN 0 AND 10),
  leisure_time INTEGER CHECK (leisure_time BETWEEN 0 AND 10),
  relationship_impact INTEGER CHECK (relationship_impact BETWEEN 0 AND 10),
  social_life_quality INTEGER CHECK (social_life_quality BETWEEN 0 AND 10),
  
  -- Sinais de Burnout
  extreme_fatigue BOOLEAN,
  cynicism BOOLEAN,
  performance_drop BOOLEAN,
  sleep_issues BOOLEAN,
  
  -- Observações
  additional_notes TEXT,
  
  -- Metadados
  is_example_data BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- BIBLIOTECA DIGITAL
-- ==========================================
CREATE TABLE library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL, -- article, ebook, podcast, video, infographic
  url TEXT,
  file_path TEXT,
  category VARCHAR(100),
  tags TEXT[],
  author VARCHAR(255),
  uploaded_by UUID REFERENCES users(id),
  views INTEGER DEFAULT 0,
  downloads INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- FÓRUM DE NARRATIVAS
-- ==========================================
CREATE TABLE narratives (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  media_type VARCHAR(50), -- text, audio, video
  media_url TEXT,
  likes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- COMENTÁRIOS DAS NARRATIVAS
-- ==========================================
CREATE TABLE narrative_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  narrative_id UUID REFERENCES narratives(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- PERGUNTAS E RESPOSTAS PRIVADAS
-- ==========================================
CREATE TABLE qa_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  admin_id UUID REFERENCES users(id),
  question TEXT NOT NULL,
  answer TEXT,
  is_answered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  answered_at TIMESTAMP
);

-- ==========================================
-- DADOS EJA BRASIL
-- ==========================================
CREATE TABLE eja_students_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year INTEGER NOT NULL,
  region VARCHAR(50),
  state VARCHAR(2),
  municipality_code VARCHAR(20),
  municipality_name VARCHAR(255),
  school_code VARCHAR(20),
  school_name VARCHAR(255),
  location VARCHAR(50), -- urbana, rural
  administrative_dependency VARCHAR(50), -- federal, estadual, municipal
  students_count INTEGER,
  teachers_count INTEGER,
  teaching_effort_level1 INTEGER,
  teaching_effort_level2 INTEGER,
  teaching_effort_level3 INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- REDE SOCIAL - COMUNIDADES
-- ==========================================
CREATE TABLE communities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  cover_image TEXT,
  creator_id UUID REFERENCES users(id),
  is_private BOOLEAN DEFAULT FALSE,
  members_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- REDE SOCIAL - MEMBROS DAS COMUNIDADES
-- ==========================================
CREATE TABLE community_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  community_id UUID REFERENCES communities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'member', -- admin, moderator, member
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(community_id, user_id)
);

-- ==========================================
-- REDE SOCIAL - POSTS
-- ==========================================
CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  community_id UUID REFERENCES communities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  media_urls TEXT[],
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- REDE SOCIAL - COMENTÁRIOS DOS POSTS
-- ==========================================
CREATE TABLE post_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- REDE SOCIAL - LIKES
-- ==========================================
CREATE TABLE post_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- ==========================================
-- REDE SOCIAL - MENSAGENS DIRETAS
-- ==========================================
CREATE TABLE direct_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  media_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- REDE SOCIAL - CONEXÕES/AMIZADES
-- ==========================================
CREATE TABLE user_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  connected_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending', -- pending, accepted, blocked
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, connected_user_id)
);

-- ==========================================
-- CMS - CURSOS
-- ==========================================
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  instructor_id UUID REFERENCES users(id),
  cover_image TEXT,
  category VARCHAR(100),
  level VARCHAR(50), -- iniciante, intermediário, avançado
  duration_hours INTEGER,
  is_published BOOLEAN DEFAULT FALSE,
  price DECIMAL(10,2) DEFAULT 0,
  enrollment_count INTEGER DEFAULT 0,
  rating DECIMAL(3,2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- CMS - MÓDULOS DOS CURSOS
-- ==========================================
CREATE TABLE course_modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  order_index INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- CMS - AULAS
-- ==========================================
CREATE TABLE course_lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES course_modules(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  video_url TEXT,
  duration_minutes INTEGER,
  order_index INTEGER,
  resources TEXT[], -- URLs de materiais complementares
  created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- CMS - MATRÍCULAS
-- ==========================================
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  progress DECIMAL(5,2) DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  UNIQUE(course_id, user_id)
);

-- ==========================================
-- CMS - PROGRESSO DAS AULAS
-- ==========================================
CREATE TABLE lesson_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enrollment_id UUID REFERENCES enrollments(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES course_lessons(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  UNIQUE(enrollment_id, lesson_id)
);

-- ==========================================
-- CMS - AVALIAÇÕES DOS CURSOS
-- ==========================================
CREATE TABLE course_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(course_id, user_id)
);

-- ==========================================
-- TELEMETRIA E LOGS
-- ==========================================
CREATE TABLE telemetry (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  event_type VARCHAR(100) NOT NULL,
  event_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- ÍNDICES PARA PERFORMANCE
-- ==========================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_anamnesis_user_id ON anamnesis(user_id);
CREATE INDEX idx_library_type ON library(type);
CREATE INDEX idx_library_category ON library(category);
CREATE INDEX idx_narratives_user_id ON narratives(user_id);
CREATE INDEX idx_communities_creator_id ON communities(creator_id);
CREATE INDEX idx_community_posts_community_id ON community_posts(community_id);
CREATE INDEX idx_courses_instructor_id ON courses(instructor_id);
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_telemetry_user_id ON telemetry(user_id);
CREATE INDEX idx_telemetry_event_type ON telemetry(event_type);
CREATE INDEX idx_eja_students_data_state ON eja_students_data(state);
CREATE INDEX idx_eja_students_data_year ON eja_students_data(year);

-- ==========================================
-- TRIGGERS PARA ATUALIZAÇÃO AUTOMÁTICA
-- ==========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_anamnesis_updated_at BEFORE UPDATE ON anamnesis FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_library_updated_at BEFORE UPDATE ON library FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_narratives_updated_at BEFORE UPDATE ON narratives FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_communities_updated_at BEFORE UPDATE ON communities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_community_posts_updated_at BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- FUNÇÕES AUXILIARES
-- ==========================================

-- Função para calcular idade
CREATE OR REPLACE FUNCTION calculate_age(birth_date DATE)
RETURNS INTEGER AS $$
BEGIN
  RETURN EXTRACT(YEAR FROM AGE(birth_date));
END;
$$ LANGUAGE plpgsql;

-- Função para calcular tempo de atuação
CREATE OR REPLACE FUNCTION calculate_eja_time(start_date DATE)
RETURNS TABLE(years INTEGER, months INTEGER) AS $$
BEGIN
  RETURN QUERY
  SELECT
    EXTRACT(YEAR FROM AGE(start_date))::INTEGER,
    EXTRACT(MONTH FROM AGE(start_date))::INTEGER;
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- POLÍTICAS DE SEGURANÇA (RLS)
-- ==========================================

-- Habilitar RLS nas tabelas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE anamnesis ENABLE ROW LEVEL SECURITY;
ALTER TABLE narratives ENABLE ROW LEVEL SECURITY;
ALTER TABLE qa_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE direct_messages ENABLE ROW LEVEL SECURITY;

-- Políticas para usuários
CREATE POLICY "Users can view their own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own data" ON users FOR UPDATE USING (auth.uid() = id);

-- Políticas para anamnese
CREATE POLICY "Users can view their own anamnesis" ON anamnesis FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own anamnesis" ON anamnesis FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own anamnesis" ON anamnesis FOR UPDATE USING (auth.uid() = user_id);

-- Políticas para narrativas
CREATE POLICY "Anyone can view public narratives" ON narratives FOR SELECT USING (is_public = true);
CREATE POLICY "Users can view their own narratives" ON narratives FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create narratives" ON narratives FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- DADOS INICIAIS
-- ==========================================

-- Criar usuário admin
INSERT INTO users (email, password_hash, full_name, is_admin, first_login, email_verified, profile_completed, onboarding_completed)
VALUES ('admin@ejacomcuidado.com', crypt('admin', gen_salt('bf')), 'Administrador', TRUE, FALSE, TRUE, TRUE, TRUE)
ON CONFLICT (email) DO UPDATE SET 
  password_hash = EXCLUDED.password_hash,
  is_admin = TRUE,
  profile_completed = TRUE,
  onboarding_completed = TRUE;

-- Categorias de biblioteca
INSERT INTO library (title, description, type, category, url)
VALUES 
  ('Guia de Bem-estar Docente', 'Material introdutório sobre saúde docente', 'ebook', 'Saúde Mental', 'https://exemplo.com/guia'),
  ('Podcast EJA em Foco', 'Discussões sobre educação de jovens e adultos', 'podcast', 'EJA', 'https://exemplo.com/podcast'),
  ('Vídeo: Prevenção do Burnout', 'Estratégias para prevenir o esgotamento profissional', 'video', 'Saúde Mental', 'https://exemplo.com/video')
ON CONFLICT DO NOTHING;

-- ==========================================
-- SEEDS DE DADOS DE EXEMPLO (ANAMNESE)
-- ==========================================
-- IMPORTANTE: Todos os dados possuem is_example_data = TRUE

-- Inserir usuários fake para demonstração
DO $$
DECLARE
  user1_id UUID;
  user2_id UUID;
  user3_id UUID;
  user4_id UUID;
  user5_id UUID;
BEGIN
  -- Usuário 1: Alta sobrecarga
  INSERT INTO users (email, full_name, gender, age, state, city, school_type, is_admin, profile_completed, onboarding_completed)
  VALUES ('maria.silva@exemplo.com', 'Maria da Silva', 'feminino', 42, 'SP', 'São Paulo', 'publica_estadual', FALSE, TRUE, TRUE)
  ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
  RETURNING id INTO user1_id;
  
  INSERT INTO anamnesis (
    user_id, physical_fatigue, sleep_quality, stress_level, concentration_level, motivation_level,
    emotional_exhaustion, irritability_level, teaching_pleasure, colleague_support, leisure_time,
    relationship_impact, social_life_quality, extreme_fatigue, cynicism, performance_drop, sleep_issues,
    physical_pain, appetite_changes, anxiety_attacks, crying_episodes,
    additional_notes, is_example_data
  ) VALUES (
    user1_id, 9, 3, 9, 4, 3,
    8, 8, 2, 5, 2,
    7, 3, TRUE, TRUE, TRUE, TRUE,
    '{"head": true, "back": true, "frequency": "daily"}', 'diminuição significativa', TRUE, TRUE,
    'Professora com 20 anos de atuação apresentando sinais claros de burnout. Dificuldade para dormir e irritação constante.',
    TRUE
  ) ON CONFLICT DO NOTHING;

  -- Usuário 2: Saúde equilibrada
  INSERT INTO users (email, full_name, gender, age, state, city, school_type, is_admin, profile_completed, onboarding_completed)
  VALUES ('joao.santos@exemplo.com', 'João Santos', 'masculino', 35, 'RJ', 'Rio de Janeiro', 'publica_municipal', FALSE, TRUE, TRUE)
  ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
  RETURNING id INTO user2_id;
  
  INSERT INTO anamnesis (
    user_id, physical_fatigue, sleep_quality, stress_level, concentration_level, motivation_level,
    emotional_exhaustion, irritability_level, teaching_pleasure, colleague_support, leisure_time,
    relationship_impact, social_life_quality, extreme_fatigue, cynicism, performance_drop, sleep_issues,
    physical_pain, appetite_changes, anxiety_attacks, crying_episodes,
    additional_notes, is_example_data
  ) VALUES (
    user2_id, 4, 7, 4, 8, 8,
    3, 3, 9, 8, 7,
    3, 8, FALSE, FALSE, FALSE, FALSE,
    '{"head": false, "back": false, "frequency": "rarely"}', 'nenhuma', FALSE, FALSE,
    'Professor recém-contratado, motivado e com bom equilíbrio entre vida pessoal e profissional.',
    TRUE
  ) ON CONFLICT DO NOTHING;

  -- Usuário 3: Problemas emocionais moderados
  INSERT INTO users (email, full_name, gender, age, state, city, school_type, is_admin, profile_completed, onboarding_completed)
  VALUES ('ana.costa@exemplo.com', 'Ana Costa', 'feminino', 48, 'MG', 'Belo Horizonte', 'publica_municipal', FALSE, TRUE, TRUE)
  ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
  RETURNING id INTO user3_id;
  
  INSERT INTO anamnesis (
    user_id, physical_fatigue, sleep_quality, stress_level, concentration_level, motivation_level,
    emotional_exhaustion, irritability_level, teaching_pleasure, colleague_support, leisure_time,
    relationship_impact, social_life_quality, extreme_fatigue, cynicism, performance_drop, sleep_issues,
    physical_pain, appetite_changes, anxiety_attacks, crying_episodes,
    additional_notes, is_example_data
  ) VALUES (
    user3_id, 6, 5, 7, 6, 5,
    7, 6, 5, 6, 4,
    6, 5, FALSE, TRUE, FALSE, TRUE,
    '{"head": true, "back": false, "frequency": "sometimes"}', 'aumento moderado', TRUE, FALSE,
    'Educadora experiente com episódios de ansiedade. Busca apoio emocional.',
    TRUE
  ) ON CONFLICT DO NOTHING;

  -- Usuário 4: Problemas físicos predominantes
  INSERT INTO users (email, full_name, gender, age, state, city, school_type, is_admin, profile_completed, onboarding_completed)
  VALUES ('carlos.oliveira@exemplo.com', 'Carlos Oliveira', 'masculino', 52, 'BA', 'Salvador', 'publica_estadual', FALSE, TRUE, TRUE)
  ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
  RETURNING id INTO user4_id;
  
  INSERT INTO anamnesis (
    user_id, physical_fatigue, sleep_quality, stress_level, concentration_level, motivation_level,
    emotional_exhaustion, irritability_level, teaching_pleasure, colleague_support, leisure_time,
    relationship_impact, social_life_quality, extreme_fatigue, cynicism, performance_drop, sleep_issues,
    physical_pain, appetite_changes, anxiety_attacks, crying_episodes,
    additional_notes, is_example_data
  ) VALUES (
    user4_id, 8, 4, 6, 7, 6,
    5, 5, 7, 7, 5,
    4, 6, TRUE, FALSE, FALSE, TRUE,
    '{"head": false, "back": true, "frequency": "daily"}', 'nenhuma', FALSE, FALSE,
    'Professor com dores crônicas nas costas devido à longa jornada em pé. Fadiga física intensa.',
    TRUE
  ) ON CONFLICT DO NOTHING;

  -- Usuário 5: Isolamento social
  INSERT INTO users (email, full_name, gender, age, state, city, school_type, is_admin, profile_completed, onboarding_completed)
  VALUES ('fernanda.lima@exemplo.com', 'Fernanda Lima', 'feminino', 39, 'RS', 'Porto Alegre', 'privada', FALSE, TRUE, TRUE)
  ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
  RETURNING id INTO user5_id;
  
  INSERT INTO anamnesis (
    user_id, physical_fatigue, sleep_quality, stress_level, concentration_level, motivation_level,
    emotional_exhaustion, irritability_level, teaching_pleasure, colleague_support, leisure_time,
    relationship_impact, social_life_quality, extreme_fatigue, cynicism, performance_drop, sleep_issues,
    physical_pain, appetite_changes, anxiety_attacks, crying_episodes,
    additional_notes, is_example_data
  ) VALUES (
    user5_id, 5, 6, 5, 7, 7,
    4, 4, 8, 3, 2,
    7, 2, FALSE, FALSE, FALSE, FALSE,
    '{"head": false, "back": false, "frequency": "rarely"}', 'nenhuma', FALSE, FALSE,
    'Professora com dificuldade de socialização no ambiente de trabalho. Pouco tempo para lazer e vida social limitada.',
    TRUE
  ) ON CONFLICT DO NOTHING;
END $$;
