import { Router, Request, Response } from 'express';
import { supabase } from '../server';
import { authMiddleware } from '../middleware/auth';

const router: Router = Router();

// Criar/Atualizar anamnese
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const anamnesisData = { ...req.body, user_id: userId };

    // Verificar se já existe anamnese
    const { data: existing } = await supabase
      .from('anamnesis')
      .select('id')
      .eq('user_id', userId)
      .single();

    let result;
    if (existing) {
      // Atualizar
      result = await supabase
        .from('anamnesis')
        .update(anamnesisData)
        .eq('user_id', userId)
        .select()
        .single();
    } else {
      // Criar
      result = await supabase
        .from('anamnesis')
        .insert([anamnesisData])
        .select()
        .single();
    }

    if (result.error) throw result.error;

    res.json({ message: 'Anamnese salva com sucesso', data: result.data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Obter anamnese do usuário
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;

    const { data, error } = await supabase
      .from('anamnesis')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    res.json(data || null);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Obter dados agregados (Admin)
router.get('/aggregated', authMiddleware, async (req: Request, res: Response) => {
  try {
    const isAdmin = (req as any).user.isAdmin;
    if (!isAdmin) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const { data: allAnamnesis, error } = await supabase
      .from('anamnesis')
      .select('*');

    if (error) throw error;

    // Calcular médias e agregados
    const totalResponses = allAnamnesis.length;
    
    // Função para calcular média de saúde por categoria
    const calculateHealthScore = (fields: string[]) => {
      const averages = fields.map(field => calculateAverage(allAnamnesis, field));
      return averages.reduce((sum, val) => sum + val, 0) / averages.length;
    };
    
    const physicalHealth = calculateHealthScore(['physical_fatigue', 'sleep_quality']);
    const mentalHealth = calculateHealthScore(['concentration_level', 'motivation_level', 'stress_level']);
    const emotionalHealth = calculateHealthScore(['emotional_exhaustion', 'irritability_level', 'teaching_pleasure']);
    const socialHealth = calculateHealthScore(['colleague_support', 'leisure_time', 'relationship_impact', 'social_life_quality']);
    const overallScore = (physicalHealth + mentalHealth + emotionalHealth + socialHealth) / 4;
    
    // Indicadores de burnout
    const extremeFatigue = countTrue(allAnamnesis, 'extreme_fatigue');
    const cynicism = countTrue(allAnamnesis, 'cynicism');
    const performanceDrop = countTrue(allAnamnesis, 'performance_drop');
    const sleepIssues = countTrue(allAnamnesis, 'sleep_issues');
    const highRiskPercentage = totalResponses > 0 
      ? ((extremeFatigue + cynicism + performanceDrop + sleepIssues) / (totalResponses * 4)) * 100 
      : 0;
    
    // Distribuição de scores
    const distribution = {
      excellent: 0,  // 8-10
      good: 0,       // 6-7
      regular: 0,    // 4-5
      attention: 0   // 0-3
    };
    
    allAnamnesis.forEach(item => {
      const score = (
        (item.physical_fatigue || 0) + (item.sleep_quality || 0) +
        (item.concentration_level || 0) + (item.motivation_level || 0) +
        (10 - (item.stress_level || 0)) + (10 - (item.emotional_exhaustion || 0)) +
        (10 - (item.irritability_level || 0)) + (item.teaching_pleasure || 0) +
        (item.colleague_support || 0) + (item.leisure_time || 0) +
        (10 - (item.relationship_impact || 0)) + (item.social_life_quality || 0)
      ) / 12;
      
      if (score >= 8) distribution.excellent++;
      else if (score >= 6) distribution.good++;
      else if (score >= 4) distribution.regular++;
      else distribution.attention++;
    });
    
    const aggregated = {
      total_responses: totalResponses,
      average_scores: {
        physical_health: physicalHealth,
        mental_health: mentalHealth,
        emotional_health: emotionalHealth,
        social_health: socialHealth,
        overall: overallScore
      },
      burnout_indicators: {
        extreme_fatigue: extremeFatigue,
        cynicism: cynicism,
        performance_drop: performanceDrop,
        sleep_issues: sleepIssues,
        high_risk_percentage: highRiskPercentage
      },
      distribution: distribution
    };

    res.json(aggregated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Funções auxiliares
function calculateAverage(data: any[], field: string): number {
  const values = data.map(item => item[field]).filter(v => v !== null && v !== undefined);
  if (values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function countTrue(data: any[], field: string): number {
  return data.filter(item => item[field] === true).length;
}

export default router;
