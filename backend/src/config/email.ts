import nodemailer from 'nodemailer';

// Configuração do transporter de e-mail
export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Template de e-mail de recuperação de senha
export const getPasswordResetEmailTemplate = (resetLink: string, userName: string) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f4f4f4;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .header {
      background: rgba(255,255,255,0.1);
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      color: #fff;
      margin: 0;
      font-size: 28px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
    }
    .content {
      background: #fff;
      padding: 40px 30px;
    }
    .content h2 {
      color: #667eea;
      margin-top: 0;
    }
    .button {
      display: inline-block;
      padding: 15px 40px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff !important;
      text-decoration: none;
      border-radius: 50px;
      font-weight: bold;
      text-align: center;
      margin: 20px 0;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
      transition: transform 0.2s;
    }
    .button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }
    .footer {
      background: #f8f9fa;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #666;
    }
    .warning {
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .logo {
      font-size: 48px;
      margin-bottom: 10px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">📚</div>
      <h1>EJAcomCuidado</h1>
    </div>
    <div class="content">
      <h2>Olá, ${userName}! 👋</h2>
      <p>Recebemos uma solicitação para redefinir sua senha na plataforma <strong>EJAcomCuidado</strong>.</p>
      <p>Clique no botão abaixo para criar uma nova senha:</p>
      <div style="text-align: center;">
        <a href="${resetLink}" class="button">Redefinir Minha Senha</a>
      </div>
      <div class="warning">
        <strong>⚠️ Importante:</strong>
        <ul style="margin: 10px 0 0 0; padding-left: 20px;">
          <li>Este link expira em <strong>1 hora</strong></li>
          <li>Se você não solicitou esta alteração, ignore este e-mail</li>
          <li>Sua senha permanecerá inalterada</li>
        </ul>
      </div>
      <p style="margin-top: 30px; font-size: 14px; color: #666;">
        Se o botão não funcionar, copie e cole o link abaixo no seu navegador:
        <br><br>
        <a href="${resetLink}" style="color: #667eea; word-break: break-all;">${resetLink}</a>
      </p>
    </div>
    <div class="footer">
      <p>Este é um e-mail automático, por favor não responda.</p>
      <p><strong>EJAcomCuidado</strong> - Plataforma de Avaliação da Saúde Docente</p>
      <p>&copy; ${new Date().getFullYear()} - Todos os direitos reservados</p>
    </div>
  </div>
</body>
</html>
  `.trim();
};

// Template de boas-vindas
export const getWelcomeEmailTemplate = (userName: string) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f4f4f4;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .header {
      background: rgba(255,255,255,0.1);
      padding: 40px;
      text-align: center;
    }
    .header h1 {
      color: #fff;
      margin: 10px 0 0 0;
      font-size: 32px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
    }
    .content {
      background: #fff;
      padding: 40px 30px;
    }
    .logo {
      font-size: 60px;
    }
    .footer {
      background: #f8f9fa;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">🎉</div>
      <h1>Bem-vindo(a)!</h1>
    </div>
    <div class="content">
      <h2 style="color: #667eea;">Olá, ${userName}! 👋</h2>
      <p>É com grande alegria que damos as boas-vindas à <strong>EJAcomCuidado</strong>!</p>
      <p>Nossa plataforma foi criada especialmente para cuidar da saúde e bem-estar dos educadores da EJA.</p>
      <h3>O que você pode fazer aqui:</h3>
      <ul>
        <li>📋 Realizar avaliações de saúde docente (Anamnese)</li>
        <li>📚 Acessar biblioteca digital com materiais exclusivos</li>
        <li>💬 Compartilhar experiências na RedeEja</li>
        <li>🎓 Participar de cursos no EduEja</li>
        <li>📊 Acompanhar dados sobre educação EJA no Brasil</li>
      </ul>
      <p>Estamos aqui para apoiá-lo(a) em sua jornada como educador(a)!</p>
      <p style="margin-top: 30px;"><strong>Equipe EJAcomCuidado</strong> ❤️</p>
    </div>
    <div class="footer">
      <p><strong>EJAcomCuidado</strong> - Plataforma de Avaliação da Saúde Docente</p>
      <p>&copy; ${new Date().getFullYear()} - Todos os direitos reservados</p>
    </div>
  </div>
</body>
</html>
  `.trim();
};

// Função para enviar e-mail
export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const info = await transporter.sendMail({
      from: `"EJAcomCuidado" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    
    console.log('✅ E-mail enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: any) {
    console.error('❌ Erro ao enviar e-mail:', error.message);
    return { success: false, error: error.message };
  }
};
