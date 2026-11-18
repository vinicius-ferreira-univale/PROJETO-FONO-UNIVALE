// Monta o Express: middlewares globais, rotas de /api e tratamento único de erros.
const express = require('express');
const { errorHandler, naoEncontrado } = require('./middlewares/errorHandler');
const { cabecalhosSeguranca, limiteRequisicoes } = require('./middlewares/seguranca');
const healthRoutes = require('./modules/health/health.routes');
const authRoutes = require('./modules/auth/auth.routes');
const pacientesRoutes = require('./modules/pacientes/pacientes.routes');
const responsaveisRoutes = require('./modules/pacientes/responsaveis.routes');
const alunosRoutes = require('./modules/pessoas/alunos.routes');
const atendimentosRoutes = require('./modules/atendimentos/atendimentos.routes');
const clinicasRoutes = require('./modules/sistema/clinicas.routes');
const modelosTextoRoutes = require('./modules/sistema/modelosTexto.routes');
const configuracoesRoutes = require('./modules/sistema/configuracoes.routes');
const examesRoutes = require('./modules/sistema/exames.routes');
const perfisPermissoesRoutes = require('./modules/sistema/perfisPermissoes.routes');
const anamnesesRoutes = require('./modules/anamneses/anamneses.routes');
const painelRoutes = require('./modules/relatorios/painel.routes');
const relatoriosRoutes = require('./modules/relatorios/relatorios.routes');
const notificacoesRoutes = require('./modules/notificacoes/notificacoes.routes');
const academicoRoutes = require('./modules/academico/academico.routes');
const equipeRoutes = require('./modules/pessoas/equipe.routes');

function criarApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1); // IP real atrás de proxy (auditoria e limite por IP)
  app.use('/api', cabecalhosSeguranca, limiteRequisicoes());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/pacientes', pacientesRoutes);
  app.use('/api/responsaveis', responsaveisRoutes);
  app.use('/api/alunos', alunosRoutes);
  app.use('/api/atendimentos', atendimentosRoutes);
  app.use('/api/clinicas', clinicasRoutes);
  app.use('/api/modelos-texto', modelosTextoRoutes);
  app.use('/api/configuracoes', configuracoesRoutes);
  app.use('/api/exames', examesRoutes);
  app.use('/api/permissoes', perfisPermissoesRoutes);
  app.use('/api/anamneses', anamnesesRoutes.porId);
  app.use('/api/painel', painelRoutes);
  app.use('/api/relatorios', relatoriosRoutes);
  app.use('/api/notificacoes', notificacoesRoutes);
  app.use('/api/periodos-letivos', academicoRoutes.periodos);
  app.use('/api/grupos', academicoRoutes.grupos);
  app.use('/api/matriculas', academicoRoutes.matriculas);
  app.use('/api/equipe', equipeRoutes);

  app.use('/api', naoEncontrado);
  app.use(errorHandler);

  return app;
}

module.exports = { criarApp };
