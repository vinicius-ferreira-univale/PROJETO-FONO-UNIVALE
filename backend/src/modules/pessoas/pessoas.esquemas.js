// Campos de pessoa usados por pacientes, responsáveis e equipe (validação Zod).
const { campos, opcional, z } = require('../../shared/validate');

const camposPessoa = {
  nome_completo: campos.textoObrigatorio(100),
  cpf: opcional(campos.cpf),
  data_nascimento: opcional(campos.data),
  email: opcional(campos.email),
  telefone: opcional(campos.digitos(10, 11, 'Telefone com DDD: 10 ou 11 números.')),
  whatsapp: opcional(campos.digitos(10, 11, 'WhatsApp com DDD: 10 ou 11 números.')),
  // Instagram: guarda só o usuário, sem o @ (migração 006).
  instagram: opcional(z.string().trim().transform((v) => v.replace(/^@+/, ''))
    .pipe(z.string().regex(/^[A-Za-z0-9._]{1,30}$/, 'Usuário do Instagram: até 30 letras, números, ponto ou _.'))),
};

const esquemaPessoa = z.object(camposPessoa);

module.exports = { camposPessoa, esquemaPessoa };
