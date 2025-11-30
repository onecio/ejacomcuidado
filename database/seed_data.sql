-- ============================================
-- DADOS DE TESTE - SEED DATABASE
-- EJAcomCuidado - Dados de Exemplo
-- ============================================

-- IMPORTANTE: Execute primeiro o arquivo create_tables.sql
-- Este script insere dados de teste para desenvolvimento

-- ============================================
-- 1. DADOS DE TESTE: qa_questions
-- ============================================

INSERT INTO qa_questions (id, user_id, title, content, category, status, views, answers_count) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', (SELECT id FROM users LIMIT 1), 
   'Como lidar com alunos desmotivados?', 
   'Tenho enfrentado dificuldades com alguns alunos que chegam muito desmotivados às aulas. Já tentei diversas abordagens, mas gostaria de saber como vocês lidam com isso. Alguma técnica específica que funciona bem?', 
   'Pedagogia', 'open', 45, 0),
  
  ('550e8400-e29b-41d4-a716-446655440002', (SELECT id FROM users LIMIT 1), 
   'Ferramentas digitais para ensino híbrido?', 
   'Com a necessidade de ensino híbrido, quais ferramentas vocês recomendam? Estou procurando algo gratuito e fácil de usar para turmas de EJA.', 
   'Tecnologia', 'open', 78, 0),
  
  ('550e8400-e29b-41d4-a716-446655440003', (SELECT id FROM users LIMIT 1), 
   'Como prevenir o burnout docente?', 
   'Estou me sentindo sobrecarregado com as demandas do trabalho. Como vocês fazem para manter o equilíbrio entre vida pessoal e profissional?', 
   'Bem-estar', 'open', 102, 0),
  
  ('550e8400-e29b-41d4-a716-446655440004', (SELECT id FROM users LIMIT 1), 
   'Estratégias de alfabetização para adultos?', 
   'Quais metodologias vocês utilizam para alfabetização de adultos? Tenho alunos com diferentes níveis e preciso de sugestões.', 
   'Pedagogia', 'resolved', 156, 0),
  
  ('550e8400-e29b-41d4-a716-446655440005', (SELECT id FROM users LIMIT 1), 
   'Como organizar o planejamento semanal?', 
   'Tenho dificuldade em organizar meu planejamento de aulas. Algum modelo ou ferramenta que facilite esse processo?', 
   'Gestão', 'open', 89, 0);


-- ============================================
-- 2. DADOS DE TESTE: qa_answers
-- ============================================

INSERT INTO qa_answers (question_id, user_id, content, is_accepted) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', (SELECT id FROM users LIMIT 1), 
   'Eu costumo começar as aulas com uma roda de conversa informal para conhecer melhor os interesses dos alunos. Depois, tento conectar o conteúdo com suas realidades. Funciona muito bem!', 
   false),
  
  ('550e8400-e29b-41d4-a716-446655440002', (SELECT id FROM users LIMIT 1), 
   'Recomendo o Google Classroom para organizar materiais e o Padlet para interações. Ambos são gratuitos e fáceis de usar!', 
   false),
  
  ('550e8400-e29b-41d4-a716-446655440004', (SELECT id FROM users LIMIT 1), 
   'Utilizo o método Paulo Freire, contextualizando com temas geradores. Funciona muito bem com turmas heterogêneas!', 
   true);


-- ============================================
-- 3. DADOS DE TESTE: redeeja_communities
-- ============================================

INSERT INTO redeeja_communities (id, name, description, category, icon, creator_id, members_count) VALUES
  ('660e8400-e29b-41d4-a716-446655440001', 
   'Práticas Pedagógicas EJA', 
   'Comunidade para compartilhar experiências e metodologias de ensino na EJA', 
   'Educação', '📚', (SELECT id FROM users LIMIT 1), 1247),
  
  ('660e8400-e29b-41d4-a716-446655440002', 
   'Saúde Mental Docente', 
   'Espaço de apoio e discussão sobre bem-estar e saúde mental dos educadores', 
   'Bem-estar', '💚', (SELECT id FROM users LIMIT 1), 892),
  
  ('660e8400-e29b-41d4-a716-446655440003', 
   'Tecnologia na Educação', 
   'Compartilhamento de ferramentas digitais e inovações tecnológicas para sala de aula', 
   'Tecnologia', '💻', (SELECT id FROM users LIMIT 1), 2156),
  
  ('660e8400-e29b-41d4-a716-446655440004', 
   'Alfabetização de Adultos', 
   'Discussões sobre métodos e desafios da alfabetização na EJA', 
   'Educação', '✍️', (SELECT id FROM users LIMIT 1), 1543),
  
  ('660e8400-e29b-41d4-a716-446655440005', 
   'Gestão de Sala EJA', 
   'Estratégias de gestão de sala de aula e resolução de conflitos', 
   'Gestão', '🎯', (SELECT id FROM users LIMIT 1), 967);


-- ============================================
-- 4. DADOS DE TESTE: redeeja_posts
-- ============================================

INSERT INTO redeeja_posts (user_id, content, community_id, media_type, likes, comments_count, shares) VALUES
  ((SELECT id FROM users LIMIT 1), 
   'Compartilhando uma experiência incrível com meus alunos hoje! Usamos storytelling para ensinar história e o engajamento foi surpreendente. Alguém mais usa essa técnica?', 
   '660e8400-e29b-41d4-a716-446655440001', 'text', 24, 8, 3),
  
  ((SELECT id FROM users LIMIT 1), 
   'Hoje percebi que estou fazendo pausas conscientes entre as aulas. Pequenas vitórias no autocuidado! 💚', 
   '660e8400-e29b-41d4-a716-446655440002', 'text', 42, 15, 7),
  
  ((SELECT id FROM users LIMIT 1), 
   'Descobri uma ferramenta gratuita de gamificação que tem transformado minhas aulas! Quem se interessar, posso compartilhar o link.', 
   '660e8400-e29b-41d4-a716-446655440003', 'text', 67, 23, 18);


-- ============================================
-- 5. DADOS DE TESTE: courses (cursos)
-- ============================================

INSERT INTO courses (id, title, description, instructor, category, thumbnail, rating, students_count, duration, level, price) VALUES
  ('770e8400-e29b-41d4-a716-446655440001', 
   'Metodologias Ativas para EJA', 
   'Aprenda as melhores técnicas de metodologias ativas aplicadas à Educação de Jovens e Adultos', 
   'Prof. Dr. Carlos Silva', 'pedagogia', '🎯', 4.8, 1234, '8h', 'Intermediário', 'Gratuito'),
  
  ('770e8400-e29b-41d4-a716-446655440002', 
   'Ferramentas Digitais na Educação', 
   'Domine ferramentas digitais para transformar suas aulas e engajar seus alunos', 
   'Profa. Ana Paula', 'tecnologia', '💻', 4.9, 2156, '12h', 'Básico', 'Gratuito'),
  
  ('770e8400-e29b-41d4-a716-446655440003', 
   'Prevenção de Burnout Docente', 
   'Estratégias práticas para prevenir o burnout e manter o equilíbrio emocional', 
   'Dr. João Santos', 'bem-estar', '🧘', 4.7, 892, '6h', 'Básico', 'Gratuito'),
  
  ('770e8400-e29b-41d4-a716-446655440004', 
   'Alfabetização de Adultos', 
   'Técnicas especializadas em alfabetização de jovens e adultos', 
   'Profa. Maria Eduarda', 'pedagogia', '✍️', 4.9, 1543, '10h', 'Avançado', 'Gratuito'),
  
  ('770e8400-e29b-41d4-a716-446655440005', 
   'Gestão de Sala de Aula EJA', 
   'Aprenda a gerenciar sua sala de aula com eficiência e empatia', 
   'Prof. Roberto Lima', 'gestao', '🎯', 4.6, 967, '5h', 'Intermediário', 'Gratuito');


-- ============================================
-- 6. DADOS DE TESTE: course_modules
-- ============================================

INSERT INTO course_modules (course_id, title, description, "order", duration) VALUES
  ('770e8400-e29b-41d4-a716-446655440001', 
   'Introdução às Metodologias Ativas', 
   'Conceitos fundamentais e importância das metodologias ativas', 1, 45),
  
  ('770e8400-e29b-41d4-a716-446655440001', 
   'Aprendizagem Baseada em Projetos', 
   'Como aplicar ABP em turmas de EJA', 2, 60),
  
  ('770e8400-e29b-41d4-a716-446655440001', 
   'Sala de Aula Invertida', 
   'Implementando a sala de aula invertida', 3, 50),
  
  ('770e8400-e29b-41d4-a716-446655440002', 
   'Ferramentas do Google Workspace', 
   'Utilizando Google Classroom, Forms e Drive', 1, 90),
  
  ('770e8400-e29b-41d4-a716-446655440002', 
   'Kahoot e Gamificação', 
   'Criando quizzes interativos e jogos educativos', 2, 75);


-- ============================================
-- 7. DADOS DE TESTE: library (biblioteca)
-- ============================================

INSERT INTO library (id, title, description, type, author, category, views, downloads, url) VALUES
  ('880e8400-e29b-41d4-a716-446655440001', 
   'Metodologias de Ensino para EJA', 
   'Guia completo de metodologias aplicadas à educação de jovens e adultos', 
   'ebook', 'Prof. Maria Santos', 'Pedagogia', 245, 89, 'https://exemplo.com/metodologias-eja.pdf'),
  
  ('880e8400-e29b-41d4-a716-446655440002', 
   'Paulo Freire e a Educação Popular', 
   'Análise dos princípios freireanos aplicados à EJA', 
   'artigo', 'Dr. Carlos Lima', 'Pedagogia', 567, 134, 'https://exemplo.com/paulo-freire.pdf'),
  
  ('880e8400-e29b-41d4-a716-446655440003', 
   'Tecnologias Digitais na Sala de Aula', 
   'Como integrar ferramentas digitais ao ensino presencial', 
   'video', 'Profa. Ana Costa', 'Tecnologia', 892, 0, 'https://youtube.com/watch?v=exemplo'),
  
  ('880e8400-e29b-41d4-a716-446655440004', 
   'Saúde Mental do Educador', 
   'Podcast sobre autocuidado e prevenção do burnout', 
   'podcast', 'Dra. Julia Mendes', 'Bem-estar', 423, 0, 'https://exemplo.com/podcast-saude-mental.mp3'),
  
  ('880e8400-e29b-41d4-a716-446655440005', 
   'Estatísticas da EJA no Brasil', 
   'Infográfico com dados atualizados sobre EJA', 
   'infografico', 'INEP', 'Dados', 678, 156, 'https://exemplo.com/estatisticas-eja.png');


-- ============================================
-- 8. DADOS DE TESTE: narratives (narrativas)
-- ============================================

INSERT INTO narratives (id, user_id, title, content, media_type, is_public, likes, views) VALUES
  ('990e8400-e29b-41d4-a716-446655440001', (SELECT id FROM users LIMIT 1), 
   'Minha jornada na alfabetização de adultos', 
   'Hoje completei 5 anos lecionando na EJA. Gostaria de compartilhar algumas reflexões sobre essa experiência transformadora. Quando comecei, tinha muitas dúvidas sobre como adaptar métodos tradicionais para alunos adultos...', 
   'text', true, 42, 156),
  
  ('990e8400-e29b-41d4-a716-446655440002', (SELECT id FROM users LIMIT 1), 
   'Superando o burnout: minha história', 
   'Há um ano, estava à beira do esgotamento. Decidi compartilhar como consegui me recuperar e estabelecer limites saudáveis.', 
   'audio', true, 67, 234),
  
  ('990e8400-e29b-41d4-a716-446655440003', (SELECT id FROM users LIMIT 1), 
   'Como transformei minha prática pedagógica', 
   'Vídeo mostrando técnicas inovadoras que implementei em minhas aulas de EJA', 
   'video', true, 89, 456);


-- ============================================
-- 9. DADOS DE TESTE: eja_data (dados EJA)
-- ============================================

INSERT INTO eja_data (state, city, year, total_students, total_teachers, total_schools, dropout_rate, approval_rate) VALUES
  ('SP', 'São Paulo', 2024, 45678, 3245, 456, 12.5, 78.3),
  ('RJ', 'Rio de Janeiro', 2024, 34567, 2456, 345, 15.2, 72.1),
  ('MG', 'Belo Horizonte', 2024, 28900, 2100, 289, 11.8, 80.5),
  ('RS', 'Porto Alegre', 2024, 23456, 1789, 234, 9.8, 82.5),
  ('BA', 'Salvador', 2024, 31234, 2345, 312, 14.3, 75.2),
  ('PR', 'Curitiba', 2024, 19876, 1456, 198, 10.5, 79.8),
  ('PE', 'Recife', 2024, 26789, 1987, 267, 13.7, 76.4),
  ('CE', 'Fortaleza', 2024, 29345, 2123, 293, 12.9, 77.6);


-- ============================================
-- VERIFICAÇÃO DOS DADOS INSERIDOS
-- ============================================

DO $$
DECLARE
    count_questions INTEGER;
    count_communities INTEGER;
    count_courses INTEGER;
BEGIN
    SELECT COUNT(*) INTO count_questions FROM qa_questions;
    SELECT COUNT(*) INTO count_communities FROM redeeja_communities;
    SELECT COUNT(*) INTO count_courses FROM courses;
    
    RAISE NOTICE '✅ Dados de teste inseridos com sucesso!';
    RAISE NOTICE '📊 Perguntas Q&A: %', count_questions;
    RAISE NOTICE '👥 Comunidades RedeEja: %', count_communities;
    RAISE NOTICE '🎓 Cursos: %', count_courses;
END $$;


-- ============================================
-- DICAS DE USO
-- ============================================

-- Para resetar e reinserir dados de teste:
-- DELETE FROM qa_answers;
-- DELETE FROM qa_questions;
-- DELETE FROM redeeja_posts;
-- DELETE FROM redeeja_communities;
-- DELETE FROM course_modules;
-- DELETE FROM course_enrollments;
-- DELETE FROM courses;
-- DELETE FROM narratives;
-- DELETE FROM library;
-- DELETE FROM eja_data;
-- 
-- Depois execute este script novamente.
