import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Listar posts do feed
router.get('/posts', async (req: Request, res: Response) => {
  try {
    const { community_id, user_id } = req.query;
    
    let query = supabase
      .from('redeeja_posts')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        ),
        communities:community_id (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false });
    
    if (community_id) {
      query = query.eq('community_id', community_id);
    }
    
    if (user_id) {
      query = query.eq('user_id', user_id);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({ posts: data || [] });
  } catch (error: any) {
    console.error('Erro ao buscar posts:', error);
    res.status(500).json({ error: error.message });
  }
});

// Buscar post por ID
router.get('/posts/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('redeeja_posts')
      .select(`
        *,
        users:user_id (
          id,
          full_name,
          profile_picture
        ),
        communities:community_id (
          id,
          name
        )
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }
    
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar novo post
router.post('/posts', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { content, community_id, media_type, media_url } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Conteúdo é obrigatório' });
    }
    
    const { data, error } = await supabase
      .from('redeeja_posts')
      .insert([
        {
          user_id: userId,
          content,
          community_id,
          media_type: media_type || 'text',
          media_url,
          likes: 0,
          comments_count: 0,
          shares: 0
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({ message: 'Post criado com sucesso', post: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar post
router.put('/posts/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { id } = req.params;
    const { content, media_type, media_url } = req.body;
    
    const { data: existing } = await supabase
      .from('redeeja_posts')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (!existing) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }
    
    if (existing.user_id !== userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    const { data, error } = await supabase
      .from('redeeja_posts')
      .update({
        content,
        media_type,
        media_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Post atualizado com sucesso', post: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar post
router.delete('/posts/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const isAdmin = (req as any).user.isAdmin;
    const { id } = req.params;
    
    const { data: existing } = await supabase
      .from('redeeja_posts')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (!existing) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }
    
    if (existing.user_id !== userId && !isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    const { error } = await supabase
      .from('redeeja_posts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    res.json({ message: 'Post deletado com sucesso' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Curtir post
router.post('/posts/:id/like', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data: post } = await supabase
      .from('redeeja_posts')
      .select('likes')
      .eq('id', id)
      .single();
    
    if (!post) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }
    
    const { data, error } = await supabase
      .from('redeeja_posts')
      .update({ likes: (post.likes || 0) + 1 })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Curtida registrada', post: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Compartilhar post
router.post('/posts/:id/share', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data: post } = await supabase
      .from('redeeja_posts')
      .select('shares')
      .eq('id', id)
      .single();
    
    if (!post) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }
    
    const { data, error } = await supabase
      .from('redeeja_posts')
      .update({ shares: (post.shares || 0) + 1 })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Compartilhamento registrado', post: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ========== COMUNIDADES ==========

// Listar comunidades
router.get('/communities', async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;
    
    let query = supabase
      .from('redeeja_communities')
      .select('*')
      .order('members_count', { ascending: false });
    
    if (category) {
      query = query.eq('category', category);
    }
    
    if (search) {
      query = query.ilike('name', `%${search}%`);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({ communities: data || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar comunidade por ID
router.get('/communities/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('redeeja_communities')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({ error: 'Comunidade não encontrada' });
    }
    
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar comunidade
router.post('/communities', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { name, description, category, icon } = req.body;
    
    if (!name || !category) {
      return res.status(400).json({ error: 'Nome e categoria são obrigatórios' });
    }
    
    const { data, error } = await supabase
      .from('redeeja_communities')
      .insert([
        {
          name,
          description,
          category,
          icon: icon || '📚',
          creator_id: userId,
          members_count: 1
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({ message: 'Comunidade criada com sucesso', community: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Entrar na comunidade
router.post('/communities/:id/join', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data: community } = await supabase
      .from('redeeja_communities')
      .select('members_count')
      .eq('id', id)
      .single();
    
    if (!community) {
      return res.status(404).json({ error: 'Comunidade não encontrada' });
    }
    
    const { data, error } = await supabase
      .from('redeeja_communities')
      .update({ members_count: (community.members_count || 0) + 1 })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Você entrou na comunidade!', community: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
