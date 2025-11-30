import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Listar todas as perguntas
router.get('/questions', async (req: Request, res: Response) => {
  try {
    const { category, status, search } = req.query;
    
    let query = supabase
      .from('qa_questions')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        )
      `)
      .order('created_at', { ascending: false });
    
    if (category) {
      query = query.eq('category', category);
    }
    
    if (status) {
      query = query.eq('status', status);
    }
    
    if (search) {
      query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({ questions: data || [] });
  } catch (error: any) {
    console.error('Erro ao buscar perguntas:', error);
    res.status(500).json({ error: error.message });
  }
});

// Buscar pergunta por ID com respostas
router.get('/questions/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Buscar pergunta
    const { data: question, error: questionError } = await supabase
      .from('qa_questions')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        )
      `)
      .eq('id', id)
      .single();
    
    if (questionError) throw questionError;
    
    if (!question) {
      return res.status(404).json({ error: 'Pergunta não encontrada' });
    }
    
    // Buscar respostas
    const { data: answers, error: answersError } = await supabase
      .from('qa_answers')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        )
      `)
      .eq('question_id', id)
      .order('created_at', { ascending: true });
    
    if (answersError) throw answersError;
    
    // Incrementar visualizações
    await supabase
      .from('qa_questions')
      .update({ views: (question.views || 0) + 1 })
      .eq('id', id);
    
    res.json({ question, answers: answers || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar nova pergunta
router.post('/questions', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { title, content, category } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ error: 'Título e conteúdo são obrigatórios' });
    }
    
    const { data, error } = await supabase
      .from('qa_questions')
      .insert([
        {
          user_id: userId,
          title,
          content,
          category: category || 'Geral',
          status: 'open',
          views: 0,
          answers_count: 0
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({ message: 'Pergunta criada com sucesso', question: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar pergunta (apenas o autor)
router.put('/questions/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { id } = req.params;
    const { title, content, category, status } = req.body;
    
    const { data: existing } = await supabase
      .from('qa_questions')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (!existing) {
      return res.status(404).json({ error: 'Pergunta não encontrada' });
    }
    
    if (existing.user_id !== userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    const { data, error } = await supabase
      .from('qa_questions')
      .update({
        title,
        content,
        category,
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Pergunta atualizada com sucesso', question: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar pergunta (autor ou admin)
router.delete('/questions/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const isAdmin = (req as any).user.isAdmin;
    const { id } = req.params;
    
    const { data: existing } = await supabase
      .from('qa_questions')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (!existing) {
      return res.status(404).json({ error: 'Pergunta não encontrada' });
    }
    
    if (existing.user_id !== userId && !isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    // Deletar respostas primeiro
    await supabase
      .from('qa_answers')
      .delete()
      .eq('question_id', id);
    
    // Deletar pergunta
    const { error } = await supabase
      .from('qa_questions')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    res.json({ message: 'Pergunta deletada com sucesso' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar resposta
router.post('/questions/:id/answers', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { id: questionId } = req.params;
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Conteúdo é obrigatório' });
    }
    
    // Criar resposta
    const { data, error } = await supabase
      .from('qa_answers')
      .insert([
        {
          question_id: questionId,
          user_id: userId,
          content
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    // Incrementar contador de respostas
    const { data: question } = await supabase
      .from('qa_questions')
      .select('answers_count')
      .eq('id', questionId)
      .single();
    
    if (question) {
      await supabase
        .from('qa_questions')
        .update({ answers_count: (question.answers_count || 0) + 1 })
        .eq('id', questionId);
    }
    
    res.status(201).json({ message: 'Resposta criada com sucesso', answer: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Marcar resposta como aceita (apenas autor da pergunta)
router.post('/answers/:id/accept', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { id: answerId } = req.params;
    
    // Buscar resposta e pergunta
    const { data: answer } = await supabase
      .from('qa_answers')
      .select('*, qa_questions!inner(user_id)')
      .eq('id', answerId)
      .single();
    
    if (!answer) {
      return res.status(404).json({ error: 'Resposta não encontrada' });
    }
    
    if (answer.qa_questions.user_id !== userId) {
      return res.status(403).json({ error: 'Apenas o autor da pergunta pode aceitar respostas' });
    }
    
    // Marcar como aceita
    const { data, error } = await supabase
      .from('qa_answers')
      .update({ is_accepted: true })
      .eq('id', answerId)
      .select()
      .single();
    
    if (error) throw error;
    
    // Atualizar status da pergunta
    await supabase
      .from('qa_questions')
      .update({ status: 'resolved' })
      .eq('id', answer.question_id);
    
    res.json({ message: 'Resposta marcada como aceita', answer: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar perguntas populares
router.get('/stats/popular', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    
    const { data, error } = await supabase
      .from('qa_questions')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        )
      `)
      .order('views', { ascending: false })
      .order('answers_count', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    
    res.json({ questions: data || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
