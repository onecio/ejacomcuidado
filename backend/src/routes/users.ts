import { Router, Request, Response } from 'express';
import { supabase } from '../server';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Obter perfil do usuário
router.get('/profile', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar perfil
router.put('/profile', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const updateData = req.body;

    console.log('📝 Atualizando perfil do usuário:', userId);
    console.log('📦 Dados recebidos:', JSON.stringify(updateData, null, 2));

    // Calcular idade se data de nascimento for fornecida
    if (updateData.birth_date) {
      const birthDate = new Date(updateData.birth_date);
      const age = Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      updateData.age = age;
    }

    // Calcular tempo de atuação EJA
    if (updateData.eja_start_date) {
      const startDate = new Date(updateData.eja_start_date);
      const now = new Date();
      const diffMs = now.getTime() - startDate.getTime();
      const years = Math.floor(diffMs / (365.25 * 24 * 60 * 60 * 1000));
      const months = Math.floor((diffMs % (365.25 * 24 * 60 * 60 * 1000)) / (30.44 * 24 * 60 * 60 * 1000));
      updateData.eja_years = years;
      updateData.eja_months = months;
    }

    // Garantir que as flags são atualizadas
    updateData.first_login = false;
    updateData.profile_completed = true;
    updateData.onboarding_completed = true;
    updateData.updated_at = new Date().toISOString();

    console.log('✅ Dados processados para update:', JSON.stringify(updateData, null, 2));

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('❌ Erro ao atualizar perfil no Supabase:', error);
      throw error;
    }

    console.log('🎉 Perfil atualizado com sucesso!');

    res.json({ 
      message: 'Perfil atualizado com sucesso', 
      user: data,
      flags: {
        profile_completed: data.profile_completed,
        onboarding_completed: data.onboarding_completed,
        first_login: data.first_login
      }
    });
  } catch (error: any) {
    console.error('💥 Erro fatal ao atualizar perfil:', error.message);
    res.status(500).json({ error: error.message, details: error });
  }
});

// Obter estatísticas dos usuários (Admin)
router.get('/stats', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const { data: users, error } = await supabase
      .from('users')
      .select('gender, age, state, city, school_type, is_admin');

    if (error) throw error;

    // Calcular estatísticas
    const stats = {
      total: users.length,
      byGender: users.reduce((acc: any, u) => {
        acc[u.gender || 'Não informado'] = (acc[u.gender || 'Não informado'] || 0) + 1;
        return acc;
      }, {}),
      byState: users.reduce((acc: any, u) => {
        acc[u.state || 'Não informado'] = (acc[u.state || 'Não informado'] || 0) + 1;
        return acc;
      }, {}),
      bySchoolType: users.reduce((acc: any, u) => {
        acc[u.school_type || 'Não informado'] = (acc[u.school_type || 'Não informado'] || 0) + 1;
        return acc;
      }, {}),
      avgAge: users.filter(u => u.age).reduce((sum, u) => sum + u.age, 0) / users.filter(u => u.age).length || 0,
    };

    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
