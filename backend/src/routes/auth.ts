import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { supabase } from '../server';
import { body, validationResult } from 'express-validator';
import { OAuth2Client } from 'google-auth-library';
import { sendEmail, getPasswordResetEmailTemplate, getWelcomeEmailTemplate } from '../config/email';

const router: Router = Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Registro de usuário
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('fullName').notEmpty().trim(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password, fullName } = req.body;

      // Verificar se usuário já existe
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser) {
        res.status(400).json({ error: 'E-mail já cadastrado' });
        return;
      }

      // Hash da senha
      const passwordHash = await bcrypt.hash(password, 10);

      // Criar usuário
      const { data: user, error } = await supabase
        .from('users')
        .insert([
          {
            email,
            password_hash: passwordHash,
            full_name: fullName,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // Gerar token JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET!,
        { expiresIn: '7d' }
      );

      // Enviar e-mail de boas-vindas
      const welcomeEmail = getWelcomeEmailTemplate(fullName);
      await sendEmail(email, 'Bem-vindo(a) à EJAcomCuidado! 🎉', welcomeEmail);

      res.status(201).json({
        message: 'Usuário criado com sucesso',
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          profile_completed: user.profile_completed || false,
          onboarding_completed: user.onboarding_completed || false,
          firstLogin: user.first_login !== undefined ? user.first_login : true,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Buscar usuário
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        res.status(401).json({ error: 'Credenciais inválidas' });
        return;
      }

      // Verificar senha
      const validPassword = await bcrypt.compare(password, user.password_hash);
      if (!validPassword) {
        res.status(401).json({ error: 'Credenciais inválidas' });
        return;
      }

      // Gerar token JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email, isAdmin: user.is_admin },
        process.env.JWT_SECRET!,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Login realizado com sucesso',
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          isAdmin: user.is_admin,
          firstLogin: user.first_login,
          profile_completed: user.profile_completed,
          onboarding_completed: user.onboarding_completed,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Login com Google (OAuth)
router.post('/google', async (req: Request, res: Response): Promise<void> => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      res.status(400).json({ error: 'Token do Google não fornecido' });
      return;
    }

    // Verificar token do Google
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      res.status(401).json({ error: 'Token inválido' });
      return;
    }

    const { sub: googleId, email, name, picture } = payload;

    // Buscar ou criar usuário
    let { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('google_id', googleId)
      .single();

    if (!user) {
      // Verificar se já existe um usuário com este e-mail
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (existingUser) {
        // Vincular conta Google ao usuário existente
        const { data: updatedUser, error } = await supabase
          .from('users')
          .update({ 
            google_id: googleId,
            profile_picture: picture || existingUser.profile_picture,
          })
          .eq('id', existingUser.id)
          .select()
          .single();

        if (error) throw error;
        user = updatedUser;
      } else {
        // Criar novo usuário
        const { data: newUser, error } = await supabase
          .from('users')
          .insert([
            {
              email,
              google_id: googleId,
              full_name: name,
              profile_picture: picture,
              email_verified: true,
            },
          ])
          .select()
          .single();

        if (error) throw error;
        user = newUser;

        // Enviar e-mail de boas-vindas
        const welcomeEmail = getWelcomeEmailTemplate(name || 'Educador(a)');
        await sendEmail(email!, 'Bem-vindo(a) à EJAcomCuidado! 🎉', welcomeEmail);
      }
    }

    // Gerar token JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, isAdmin: user.is_admin },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login com Google realizado com sucesso',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        isAdmin: user.is_admin,
        firstLogin: user.first_login,
        profilePicture: user.profile_picture,
        profile_completed: user.profile_completed,
        onboarding_completed: user.onboarding_completed,
      },
    });
  } catch (error: any) {
    console.error('Erro no login Google:', error);
    res.status(500).json({ error: 'Erro ao processar login com Google' });
  }
});

// Recuperação de senha
router.post(
  '/forgot-password',
  [body('email').isEmail().normalizeEmail()],
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.body;

      // Buscar usuário
      const { data: user } = await supabase
        .from('users')
        .select('id, email, full_name')
        .eq('email', email)
        .single();

      if (!user) {
        // Não revelar se o e-mail existe ou não por segurança
        res.json({ message: 'Se o e-mail existir, um link foi enviado' });
        return;
      }

      // Gerar token de recuperação
      const resetToken = jwt.sign(
        { userId: user.id, type: 'password-reset' },
        process.env.JWT_SECRET!,
        { expiresIn: '1h' }
      );

      // Criar link de recuperação
      const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      
      // Enviar e-mail com o link de recuperação
      const emailTemplate = getPasswordResetEmailTemplate(resetLink, user.full_name || 'Usuário');
      await sendEmail(user.email, 'Redefinição de Senha - EJAcomCuidado', emailTemplate);

      res.json({ message: 'Link de recuperação enviado por e-mail' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Reset de senha
router.post(
  '/reset-password',
  [
    body('token').notEmpty(),
    body('newPassword').isLength({ min: 6 }),
  ],
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { token, newPassword } = req.body;

      // Verificar token
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
      
      if (decoded.type !== 'password-reset') {
        res.status(400).json({ error: 'Token inválido' });
        return;
      }

      // Hash da nova senha
      const passwordHash = await bcrypt.hash(newPassword, 10);

      // Atualizar senha
      const { error } = await supabase
        .from('users')
        .update({ password_hash: passwordHash })
        .eq('id', decoded.userId);

      if (error) throw error;

      res.json({ message: 'Senha alterada com sucesso' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Solicitar recuperação de senha (enviar e-mail com token)
router.post(
  '/forgot-password',
  [
    body('email').isEmail().normalizeEmail(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email } = req.body;

      // Buscar usuário
      const { data: user } = await supabase
        .from('users')
        .select('id, full_name, email')
        .eq('email', email)
        .single();

      // Sempre retornar sucesso (segurança: não revelar se e-mail existe)
      if (!user) {
        res.json({ message: 'Se o e-mail existir, enviaremos as instruções de recuperação' });
        return;
      }

      // Gerar token de recuperação (expira em 1 hora)
      const resetToken = jwt.sign(
        { userId: user.id, email: user.email, type: 'password-reset' },
        process.env.JWT_SECRET!,
        { expiresIn: '1h' }
      );

      // Salvar token no banco (opcional, para invalidar tokens antigos)
      await supabase
        .from('password_reset_tokens')
        .insert([
          {
            user_id: user.id,
            token: resetToken,
            expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 hora
          }
        ]);

      // Enviar e-mail com link de recuperação
      const resetLink = `${process.env.FRONTEND_URL}/auth/reset-password?token=${resetToken}`;
      const emailContent = getPasswordResetEmailTemplate(user.full_name, resetLink);
      
      await sendEmail(
        user.email,
        'Recuperação de Senha - EJAcomCuidado',
        emailContent
      );

      res.json({ message: 'Se o e-mail existir, enviaremos as instruções de recuperação' });
    } catch (error: any) {
      console.error('Erro ao processar recuperação de senha:', error);
      res.status(500).json({ error: 'Erro ao processar solicitação' });
    }
  }
);

// Validar token de recuperação
router.get('/validate-reset-token', async (req: Request, res: Response) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ error: 'Token não fornecido' });
    }

    // Verificar se token é válido
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    if (decoded.type !== 'password-reset') {
      return res.status(400).json({ error: 'Token inválido' });
    }

    // Verificar se token está no banco e ainda válido
    const { data: tokenRecord } = await supabase
      .from('password_reset_tokens')
      .select('*')
      .eq('token', token)
      .eq('user_id', decoded.userId)
      .single();

    if (!tokenRecord) {
      return res.status(400).json({ error: 'Token não encontrado ou já utilizado' });
    }

    if (new Date(tokenRecord.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Token expirado' });
    }

    if (tokenRecord.used) {
      return res.status(400).json({ error: 'Token já utilizado' });
    }

    res.json({ valid: true, email: decoded.email });
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({ error: 'Token expirado' });
    }
    res.status(400).json({ error: 'Token inválido' });
  }
});

// Resetar senha com token
router.post(
  '/reset-password',
  [
    body('token').notEmpty(),
    body('newPassword').isLength({ min: 6 }),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { token, newPassword } = req.body;

      // Verificar token
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

      if (decoded.type !== 'password-reset') {
        return res.status(400).json({ error: 'Token inválido' });
      }

      // Verificar se token ainda é válido no banco
      const { data: tokenRecord } = await supabase
        .from('password_reset_tokens')
        .select('*')
        .eq('token', token)
        .eq('user_id', decoded.userId)
        .single();

      if (!tokenRecord) {
        return res.status(400).json({ error: 'Token inválido' });
      }

      if (new Date(tokenRecord.expires_at) < new Date()) {
        return res.status(400).json({ error: 'Token expirado' });
      }

      if (tokenRecord.used) {
        return res.status(400).json({ error: 'Token já utilizado' });
      }

      // Hash da nova senha
      const passwordHash = await bcrypt.hash(newPassword, 10);

      // Atualizar senha
      const { error: updateError } = await supabase
        .from('users')
        .update({ password_hash: passwordHash })
        .eq('id', decoded.userId);

      if (updateError) throw updateError;

      // Marcar token como usado
      await supabase
        .from('password_reset_tokens')
        .update({ used: true, used_at: new Date().toISOString() })
        .eq('token', token);

      res.json({ message: 'Senha resetada com sucesso. Você já pode fazer login.' });
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        return res.status(400).json({ error: 'Token expirado' });
      }
      console.error('Erro ao resetar senha:', error);
      res.status(500).json({ error: 'Erro ao resetar senha' });
    }
  }
);

export default router;
