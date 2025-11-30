import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Listar todos os cursos
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, level, search } = req.query;
    
    let query = supabase
      .from('courses')
      .select('*')
      .order('students_count', { ascending: false });
    
    if (category && category !== 'todos') {
      query = query.eq('category', category);
    }
    
    if (level) {
      query = query.eq('level', level);
    }
    
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({ courses: data || [] });
  } catch (error: any) {
    console.error('Erro ao buscar cursos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Buscar curso por ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({ error: 'Curso não encontrado' });
    }
    
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Criar novo curso (admin only)
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado. Apenas administradores podem criar cursos.' });
    }
    
    const { 
      title, 
      description, 
      instructor, 
      category, 
      thumbnail, 
      level, 
      duration,
      price 
    } = req.body;
    
    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Título, descrição e categoria são obrigatórios' });
    }
    
    const { data, error } = await supabase
      .from('courses')
      .insert([
        {
          title,
          description,
          instructor,
          category,
          thumbnail: thumbnail || '📚',
          level: level || 'Básico',
          duration: duration || '0h',
          price: price || 'Gratuito',
          rating: 0,
          students_count: 0
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    res.status(201).json({ message: 'Curso criado com sucesso', course: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar curso (admin only)
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    const { id } = req.params;
    const { 
      title, 
      description, 
      instructor, 
      category, 
      thumbnail, 
      level, 
      duration,
      price 
    } = req.body;
    
    const { data, error } = await supabase
      .from('courses')
      .update({
        title,
        description,
        instructor,
        category,
        thumbnail,
        level,
        duration,
        price,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json({ message: 'Curso atualizado com sucesso', course: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar curso (admin only)
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    
    const { id } = req.params;
    
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    res.json({ message: 'Curso deletado com sucesso' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Matricular-se em um curso
router.post('/enroll', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { course_id } = req.body;
    
    if (!course_id) {
      return res.status(400).json({ error: 'ID do curso é obrigatório' });
    }
    
    // Verificar se já está matriculado
    const { data: existing } = await supabase
      .from('course_enrollments')
      .select('*')
      .eq('user_id', userId)
      .eq('course_id', course_id)
      .single();
    
    if (existing) {
      return res.status(400).json({ error: 'Você já está matriculado neste curso' });
    }
    
    // Criar matrícula
    const { data: enrollment, error: enrollError } = await supabase
      .from('course_enrollments')
      .insert([
        {
          user_id: userId,
          course_id,
          progress: 0,
          completed: false
        }
      ])
      .select()
      .single();
    
    if (enrollError) throw enrollError;
    
    // Incrementar contador de alunos
    const { data: course } = await supabase
      .from('courses')
      .select('students_count')
      .eq('id', course_id)
      .single();
    
    if (course) {
      await supabase
        .from('courses')
        .update({ students_count: (course.students_count || 0) + 1 })
        .eq('id', course_id);
    }
    
    res.status(201).json({ message: 'Matrícula realizada com sucesso', enrollment });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Listar meus cursos
router.get('/my/enrollments', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    
    const { data, error } = await supabase
      .from('course_enrollments')
      .select(`
        *,
        courses (*)
      `)
      .eq('user_id', userId)
      .order('enrolled_at', { ascending: false });
    
    if (error) throw error;
    
    res.json({ enrollments: data || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Listar módulos de um curso
router.get('/:id/modules', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('course_modules')
      .select('*')
      .eq('course_id', id)
      .order('order', { ascending: true });
    
    if (error) throw error;
    
    res.json({ modules: data || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Estatísticas dos cursos
router.get('/stats/summary', async (req: Request, res: Response) => {
  try {
    const { data: courses } = await supabase
      .from('courses')
      .select('*');
    
    const { data: enrollments } = await supabase
      .from('course_enrollments')
      .select('*');
    
    const totalCourses = courses?.length || 0;
    const totalStudents = enrollments?.length || 0;
    const totalCompleted = enrollments?.filter(e => e.completed).length || 0;
    const avgRating = courses?.reduce((acc, c) => acc + (c.rating || 0), 0) / totalCourses || 0;
    
    res.json({
      total_courses: totalCourses,
      total_students: totalStudents,
      total_completed: totalCompleted,
      avg_rating: avgRating.toFixed(1)
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
