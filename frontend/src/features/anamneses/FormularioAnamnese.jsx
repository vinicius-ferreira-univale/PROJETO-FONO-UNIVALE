import { CampoFormulario } from './CampoFormulario';

const vazio = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)
  || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);

/**
 * Desenha qualquer anamnese a partir do esquema. Seções recolhíveis com contagem de preenchidos.
 * erros: { 'resposta.<id>': mensagem } (vindos da API).
 */
export function FormularioAnamnese({ esquema, resposta, onMudar, erros = {}, somenteLeitura = false }) {
  return (
    <div className="flex flex-col gap-3">
      {esquema.secoes.map((secao, i) => {
        const preenchidos = secao.campos.filter((c) => !vazio(resposta[c.id])).length;
        const comErro = secao.campos.some((c) => erros[`resposta.${c.id}`]);
        return (
          <details key={secao.id} open={i === 0 || comErro} className="group rounded-xl border border-borda bg-superficie">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 py-2">
              <span className="font-semibold">{secao.titulo}</span>
              <span className={`text-xs tabular-nums ${comErro ? 'text-perigo' : 'text-texto-suave'}`}>
                {comErro ? 'confira' : `${preenchidos}/${secao.campos.length}`}
                <span className="ml-2 inline-block transition-transform group-open:rotate-180" aria-hidden="true">▾</span>
              </span>
            </summary>
            <div className="grid gap-4 border-t border-borda px-4 py-4 md:grid-cols-2">
              {secao.campos.map((campo) => (
                <div key={campo.id} className={['texto_longo', 'multipla_escolha', 'lista_itens', 'escala'].includes(campo.tipo) ? 'md:col-span-2' : ''}>
                  <CampoFormulario
                    campo={campo}
                    valor={resposta[campo.id]}
                    onMudar={(v) => onMudar({ ...resposta, [campo.id]: v })}
                    erro={erros[`resposta.${campo.id}`]}
                    somenteLeitura={somenteLeitura}
                  />
                </div>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}

/** Valores que vêm do cadastro (campo.origem) — RF36. */
export function preencherDoCadastro(esquema, paciente, resposta, idade) {
  const fontes = {
    'paciente.nome_completo': paciente.nome_completo,
    'paciente.data_nascimento': paciente.data_nascimento,
    'paciente.idade': idade,
    'paciente.cod_prontuario': paciente.cod_prontuario,
    'paciente.responsaveis': (paciente.responsaveis || []).map((r) => (r.grau_parentesco ? `${r.nome_completo} (${r.grau_parentesco})` : r.nome_completo)).join('; '),
  };
  const novo = { ...resposta };
  for (const campo of esquema.secoes.flatMap((s) => s.campos)) {
    if (campo.origem && vazio(novo[campo.id]) && !vazio(fontes[campo.origem])) novo[campo.id] = fontes[campo.origem];
  }
  return novo;
}

/** Tira respostas vazias antes de enviar (a API trata ausente como "não respondido"). */
export function limparResposta(resposta) {
  return Object.fromEntries(Object.entries(resposta).filter(([, v]) => !vazio(v)));
}
