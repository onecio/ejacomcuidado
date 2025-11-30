import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Listar dados da EJA (por estado, município, etc.)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { state, city, year } = req.query;
    
    let query = supabase
      .from('eja_data')
      .select('*')
      .order('year', { ascending: false });
    
    if (state) {
      query = query.eq('state', state);
    }
    
    if (city) {
      query = query.ilike('city', `%${city}%`);
    }
    
    if (year) {
      query = query.eq('year', year);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({ data: data || [] });
  } catch (error: any) {
    console.error('Erro ao buscar dados da EJA:', error);
    res.status(500).json({ error: error.message });
  }
});

// Buscar registro por ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('eja_data')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({ error: 'Registro não encontrado' });
    }
    
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar novo registro (admin only)
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado. Apenas administradores podem criar registros.' });
    }
    
    const { 
      state, 
      city, 
      year, 
      total_students, 
      total_teachers, 
      total_schools,
      dropout_rate,
      approval_rate
    } = req.body;
    
    if (!state || !city || !year) {
      return res.status(400).json({ error: 'Estado, cidade e ano são obrigatórios' });
    }
    
    const { data, error } = await supabase
      .from('eja_data')
      .insert([
        {
          state,
          city,
          year,
          total_students: total_students || 0,
          total_teachers: total_teachers || 0,
          total_schools: total_schools || 0,
          dropout_rate: dropout_rate || 0,
          approval_rate: approval_rate || 0
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({ message: 'Registro criado com sucesso', record: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar registro (admin only)
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    const { id } = req.params;
    const { 
      state, 
      city, 
      year, 
      total_students, 
      total_teachers, 
      total_schools,
      dropout_rate,
      approval_rate
    } = req.body;
    
    const { data, error } = await supabase
      .from('eja_data')
      .update({
        state,
        city,
        year,
        total_students,
        total_teachers,
        total_schools,
        dropout_rate,
        approval_rate,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Registro atualizado com sucesso', record: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar registro (admin only)
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    const { id } = req.params;
    
    const { error } = await supabase
      .from('eja_data')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    res.json({ message: 'Registro deletado com sucesso' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Estatísticas gerais
router.get('/stats/summary', async (req: Request, res: Response) => {
  try {
    const { data: records } = await supabase
      .from('eja_data')
      .select('*');
    
    const totalStudents = records?.reduce((sum, r) => sum + (r.total_students || 0), 0) || 0;
    const totalTeachers = records?.reduce((sum, r) => sum + (r.total_teachers || 0), 0) || 0;
    const totalSchools = records?.reduce((sum, r) => sum + (r.total_schools || 0), 0) || 0;
    const avgDropoutRate = records?.reduce((sum, r) => sum + (r.dropout_rate || 0), 0) / (records?.length || 1) || 0;
    const avgApprovalRate = records?.reduce((sum, r) => sum + (r.approval_rate || 0), 0) / (records?.length || 1) || 0;
    
    res.json({
      total_students: totalStudents,
      total_teachers: totalTeachers,
      total_schools: totalSchools,
      avg_dropout_rate: avgDropoutRate.toFixed(1),
      avg_approval_rate: avgApprovalRate.toFixed(1),
      total_records: records?.length || 0
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Estatísticas por estado
router.get('/stats/by-state', async (req: Request, res: Response) => {
  try {
    const { data: records } = await supabase
      .from('eja_data')
      .select('*');
    
    // Agrupar por estado
    const byState = records?.reduce((acc: any, record: any) => {
      const state = record.state;
      if (!acc[state]) {
        acc[state] = {
          state,
          total_students: 0,
          total_teachers: 0,
          total_schools: 0,
          cities: []
        };
      }
      acc[state].total_students += record.total_students || 0;
      acc[state].total_teachers += record.total_teachers || 0;
      acc[state].total_schools += record.total_schools || 0;
      if (!acc[state].cities.includes(record.city)) {
        acc[state].cities.push(record.city);
      }
      return acc;
    }, {});
    
    const stats = Object.values(byState || {});
    
    res.json({ stats });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
