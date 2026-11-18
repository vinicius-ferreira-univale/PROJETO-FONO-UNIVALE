// PESSOAS: dados comuns de toda pessoa. Cada categoria (paciente, responsável, aluno…) grava aqui + no seu subtipo,
// na mesma transação (RN01 — o subtipo precisa bater com tipo_pessoa).
const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');
const { agora } = require('../../shared/utils/datas');

const CAMPOS = ['nome_completo', 'cpf', 'data_nascimento', 'email', 'telefone', 'whatsapp', 'instagram'];

const pessoasRepository = {
  CAMPOS,

  async inserir(tipoPessoa, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const resultado = await db.query(
      `INSERT INTO PESSOAS (tipo_pessoa, nome_completo, cpf, data_nascimento, email, telefone, whatsapp, instagram, data_hora_cadastro)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [tipoPessoa, linha.nome_completo, linha.cpf ?? null, linha.data_nascimento ?? null,
        linha.email ?? null, linha.telefone ?? null, linha.whatsapp ?? null, linha.instagram || null, agora()],
      conexao,
    );
    return resultado.insertId;
  },

  /** Atualiza só os campos informados (lista fechada de colunas). */
  async atualizar(idPessoa, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const colunas = Object.keys(linha);
    if (!colunas.length) return;
    await db.query(
      `UPDATE PESSOAS SET ${colunas.map((c) => `${c} = ?`).join(', ')} WHERE id_pessoa = ?`,
      [...colunas.map((c) => linha[c]), idPessoa],
      conexao,
    );
  },
};

module.exports = pessoasRepository;
