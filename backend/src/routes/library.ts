import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Listar todos os recursos da biblioteca com filtros opcionais
router.get('/', async (req: Request, res: Response) => {
  try {
    const { type, category, search } = req.query;
    
    let query = supabase
      .from('library')
      .select('*')
      .order('created_at', { ascending: false });
    
    // Filtro por tipo
    if (type && type !== 'todos') {
      query = query.eq('type', type);
    }
    
    // Filtro por categoria
    if (category) {
      query = query.eq('category', category);
    }
    
    // Busca textual
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({ items: data || [] });
  } catch (error: any) {
    console.error('Erro ao buscar biblioteca:', error);
    res.status(500).json({ error: error.message });
  }
});

// Buscar recurso por ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('library')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({ error: 'Recurso não encontrado' });
    }
    
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar novo recurso (apenas admin)
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
    }
    
    const { title, description, type, url, file_path, category, tags, author } = req.body;
    
    const { data, error } = await supabase
      .from('library')
      .insert([
        {
          title,
          description,
          type,
          url,
          file_path,
          category,
          tags,
          author,
          uploaded_by: (req as any).user.userId,
          views: 0,
          downloads: 0
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({ message: 'Recurso criado com sucesso', item: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar recurso (apenas admin)
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
    }
    
    const { id } = req.params;
    const { title, description, type, url, file_path, category, tags, author } = req.body;
    
    const { data, error } = await supabase
      .from('library')
      .update({
        title,
        description,
        type,
        url,
        file_path,
        category,
        tags,
        author,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Recurso atualizado com sucesso', item: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar recurso (apenas admin)
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
    }
    
    const { id } = req.params;
    
    const { error } = await supabase
      .from('library')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    res.json({ message: 'Recurso deletado com sucesso' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Incrementar visualizações
router.post('/:id/view', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase.rpc('increment_views', { row_id: id });
    
    if (error) {
      // Se RPC não existir, fazer manualmente
      const { data: item } = await supabase
        .from('library')
        .select('views')
        .eq('id', id)
        .single();
      
      if (item) {
        await supabase
          .from('library')
          .update({ views: (item.views || 0) + 1 })
          .eq('id', id);
      }
    }
    
    res.json({ message: 'Visualização registrada' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Incrementar downloads
router.post('/:id/download', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data: item } = await supabase
      .from('library')
      .select('downloads')
      .eq('id', id)
      .single();
    
    if (item) {
      await supabase
        .from('library')
        .update({ downloads: (item.downloads || 0) + 1 })
        .eq('id', id);
    }
    
    res.json({ message: 'Download registrado' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar estatísticas da biblioteca
router.get('/stats/summary', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('library')
      .select('type');
    
    if (error) throw error;
    
    const stats = {
      total: data.length,
      artigos: data.filter(item => item.type === 'article').length,
      ebooks: data.filter(item => item.type === 'ebook').length,
      videos: data.filter(item => item.type === 'video').length,
      podcasts: data.filter(item => item.type === 'podcast').length,
      infograficos: data.filter(item => item.type === 'infographic').length
    };
    
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
