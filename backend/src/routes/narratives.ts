import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Listar todas as narrativas (públicas ou do usuário logado)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { media_type, is_public, user_id } = req.query;
    
    let query = supabase
      .from('narratives')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        )
      `)
      .order('created_at', { ascending: false });
    
    // Filtro por tipo de mídia
    if (media_type) {
      query = query.eq('media_type', media_type);
    }
    
    // Filtro por visibilidade
    if (is_public !== undefined) {
      query = query.eq('is_public', is_public === 'true');
    }
    
    // Filtro por usuário
    if (user_id) {
      query = query.eq('user_id', user_id);
    } else {
      // Se não especificar usuário, mostrar apenas públicas
      query = query.eq('is_public', true);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({ narratives: data || [] });
  } catch (error: any) {
    console.error('Erro ao buscar narrativas:', error);
    res.status(500).json({ error: error.message });
  }
});

// Buscar narrativa por ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('narratives')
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
    
    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({ error: 'Narrativa não encontrada' });
    }
    
    // Incrementar views
    await supabase
      .from('narratives')
      .update({ views: (data.views || 0) + 1 })
      .eq('id', id);
    
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar nova narrativa (usuário autenticado)
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { title, content, media_type, media_url, is_public } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ error: 'Título e conteúdo são obrigatórios' });
    }
    
    const { data, error } = await supabase
      .from('narratives')
      .insert([
        {
          user_id: userId,
          title,
          content,
          media_type: media_type || 'text',
          media_url,
          is_public: is_public !== undefined ? is_public : true,
          likes: 0,
          views: 0
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({ message: 'Narrativa criada com sucesso', narrative: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar narrativa (apenas o autor)
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { id } = req.params;
    const { title, content, media_type, media_url, is_public } = req.body;
    
    // Verificar se a narrativa pertence ao usuário
    const { data: existing } = await supabase
      .from('narratives')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (!existing) {
      return res.status(404).json({ error: 'Narrativa não encontrada' });
    }
    
    if (existing.user_id !== userId) {
      return res.status(403).json({ error: 'Acesso negado. Você não é o autor desta narrativa.' });
    }
    
    const { data, error } = await supabase
      .from('narratives')
      .update({
        title,
        content,
        media_type,
        media_url,
        is_public,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Narrativa atualizada com sucesso', narrative: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar narrativa (apenas o autor ou admin)
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const isAdmin = (req as any).user.isAdmin;
    const { id } = req.params;
    
    // Verificar se a narrativa pertence ao usuário ou se é admin
    const { data: existing } = await supabase
      .from('narratives')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (!existing) {
      return res.status(404).json({ error: 'Narrativa não encontrada' });
    }
    
    if (existing.user_id !== userId && !isAdmin) {
      return res.status(403).json({ error: 'Acesso negado.' });
    }
    
    const { error } = await supabase
      .from('narratives')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    res.json({ message: 'Narrativa deletada com sucesso' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Curtir narrativa
router.post('/:id/like', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data: narrative } = await supabase
      .from('narratives')
      .select('likes')
      .eq('id', id)
      .single();
    
    if (!narrative) {
      return res.status(404).json({ error: 'Narrativa não encontrada' });
    }
    
    const { data, error } = await supabase
      .from('narratives')
      .update({ likes: (narrative.likes || 0) + 1 })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Curtida registrada', narrative: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar narrativas mais populares
router.get('/stats/popular', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    
    const { data, error } = await supabase
      .from('narratives')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        )
      `)
      .eq('is_public', true)
      .order('likes', { ascending: false })
      .order('views', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    
    res.json({ narratives: data || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
