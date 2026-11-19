// Equipe: /api/equipe — professores, alunos e funcionários. Alterar: USUARIO_GERENCIAR (migrações 001/002); consultar: também EQUIPE_VER (004).
// Na URL o tipo vai no plural: /api/equipe/professores/3, /api/equipe/alunos/7, /api/equipe/funcionarios/1.
const { Router } = require('express');
const { validate, campos, opcional, z } = require('../../shared/validate');
const { protegido } = require('../../middlewares/exigirPermissao');
const { esquemaPaginacao } = require('../../shared/paginacao');
const { camposPessoa } = require('./pessoas.esquemas');
const controller = require('./equipe.controller');

const router = Router();
const GERENCIAR = 'USUARIO_GERENCIAR';
// Consultar (listas e ficha): quem gerencia ou quem só vê a equipe (EQUIPE_VER, migração 004 — professores e secretaria).
const CONSULTAR = [GERENCIAR, 'EQUIPE_VER'];
const TIPOS = ['PROFESSOR', 'ALUNO', 'FUNCIONARIO'];
const PLURAL = { professores: 'PROFESSOR', alunos: 'ALUNO', funcionarios: 'FUNCIONARIO' };

const paramMembro = z.object({
  tipo: z.enum(Object.keys(PLURAL), { error: 'Tipo inválido.' }).transform((t) => PLURAL[t]),
  id: campos.id,
});
const senha = z.string().min(8, 'Use pelo menos 8 caracteres.').max(200);

// Campos de cada categoria. Sem .default() (Zod 4 aplica default também no .partial() do PUT).
const proprios = {
  ra: opcional(z.string().trim().max(30)), // opcional (migração 007): aluno pode ser cadastrado antes de ter RA
  registro_crfa: opcional(z.string().trim().max(20)),
  coordenador: z.boolean(),
  cargo: campos.textoObrigatorio(50),
};
const base = { ...camposPessoa, email_login: campos.email };

const esquemaCriar = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('PROFESSOR'), ...base, senha, registro_crfa: proprios.registro_crfa, coordenador: proprios.coordenador.optional() }),
  z.object({ tipo: z.literal('ALUNO'), ...base, senha, ra: proprios.ra }),
  z.object({ tipo: z.literal('FUNCIONARIO'), ...base, senha, cargo: proprios.cargo }),
], { error: 'Escolha o tipo: professor, aluno ou funcionário.' });

// Edição parcial: a API só grava as colunas da categoria do cadastro (lista fechada no repository).
const esquemaEditar = z.object({ ...base, ...proprios }).partial();

router.get('/', ...protegido(CONSULTAR), validate({
  query: z.object({
    tipo: z.enum(TIPOS).optional(),
    situacao: z.enum(['ATIVO', 'INATIVO', 'BLOQUEADO']).optional(),
    busca: z.string().trim().max(100).optional(),
    ...esquemaPaginacao,
  }),
}), controller.listar);
router.post('/', ...protegido(GERENCIAR), validate({ body: esquemaCriar }), controller.criar);
router.get('/:tipo/:id', ...protegido(CONSULTAR), validate({ params: paramMembro }), controller.obter);
router.put('/:tipo/:id', ...protegido(GERENCIAR), validate({ params: paramMembro, body: esquemaEditar }), controller.atualizar);
router.put('/:tipo/:id/situacao', ...protegido(GERENCIAR), validate({
  params: paramMembro,
  body: z.object({ situacao: z.enum(['ATIVO', 'INATIVO', 'BLOQUEADO'], { error: 'Situação inválida.' }) }),
}), controller.mudarSituacao);
router.put('/:tipo/:id/senha', ...protegido(GERENCIAR), validate({ params: paramMembro, body: z.object({ senha }) }), controller.redefinirSenha);

module.exports = router;
