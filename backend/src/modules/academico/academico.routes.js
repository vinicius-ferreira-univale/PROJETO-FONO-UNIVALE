// Acadêmico: /api/periodos-letivos (com matrículas) e /api/grupos. Gravar exige ACADEMICO_GERENCIAR (migração 001);
// ler as listas basta estar logado (não é dado de paciente; serve para filtros e relatórios).
const { Router } = require('express');
const { validate, campos, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const controller = require('./academico.controller');

const paramId = z.object({ id: campos.id });
const GERENCIAR = 'ACADEMICO_GERENCIAR';

// Sem .default() nos esquemas (Zod 4 aplica default dentro do .partial()).
const esquemaPeriodo = z.object({
  periodo: campos.textoObrigatorio(20),
  data_inicio: campos.data,
  data_fim: campos.data,
});
const esquemaGrupo = z.object({ grupo: campos.textoObrigatorio(50) });

const periodos = Router();
periodos.get('/', ...protegido(), controller.listarPeriodos);
periodos.post('/', ...protegido(GERENCIAR), validate({ body: esquemaPeriodo }), controller.criarPeriodo);
periodos.put('/:id', ...protegido(GERENCIAR), validate({
  params: paramId,
  body: esquemaPeriodo.partial().extend({ situacao: z.enum(['ATIVO', 'ENCERRADO', 'CANCELADO']).optional() }),
}), controller.atualizarPeriodo);
periodos.get('/:id/matriculas', ...protegido(GERENCIAR), validate({ params: paramId }), controller.listarMatriculas);
// Matricular ou trocar de grupo (a troca encerra a matrícula ativa na mesma transação).
periodos.post('/:id/matriculas', ...protegido(GERENCIAR), validate({
  params: paramId,
  body: z.object({ id_aluno: campos.id, id_grupo: campos.id }),
}), controller.matricular);

const grupos = Router();
grupos.get('/', ...protegido(), controller.listarGrupos);
grupos.post('/', ...protegido(GERENCIAR), validate({ body: esquemaGrupo }), controller.criarGrupo);
grupos.put('/:id', ...protegido(GERENCIAR), validate({
  params: paramId,
  body: esquemaGrupo.partial().extend({ situacao: z.enum(['ATIVO', 'INATIVO']).optional() }),
}), controller.atualizarGrupo);

const matriculas = Router();
matriculas.put('/:id/situacao', ...protegido(GERENCIAR), validate({
  params: paramId,
  body: z.object({ situacao: z.enum(['ENCERRADA', 'TRANCADA', 'CANCELADA'], { error: 'Situação inválida.' }) }),
}), controller.finalizarMatricula);

module.exports = { periodos, grupos, matriculas };
