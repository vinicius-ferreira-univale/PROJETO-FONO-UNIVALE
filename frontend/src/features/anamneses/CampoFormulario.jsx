import { cn } from '../../lib/cn';
import { Field, Input, Textarea } from '../../components/ui';

// Um campo do esquema (formularios/README.md) → controle da tela. Valor no mesmo formato que a API valida.

function Opcao({ marcado, onClick, children, tipo = 'checkbox', desabilitado }) {
  return (
    <button
      type="button"
      role={tipo}
      aria-checked={marcado}
      disabled={desabilitado}
      onClick={onClick}
      className={cn(
        'min-h-10 rounded-full border px-3 text-sm',
        marcado ? 'border-primaria bg-primaria-suave font-medium text-primaria' : 'border-borda hover:bg-superficie-2',
        desabilitado && 'cursor-default opacity-80 hover:bg-transparent',
      )}
    >
      {children}
    </button>
  );
}

const rotuloOpcao = (o, campo) => campo?.rotulos?.[o] ?? String(o).replace(/_/g, ' ');

export function CampoFormulario({ campo, valor, onMudar, erro, somenteLeitura }) {
  const ro = somenteLeitura || campo.somenteLeitura;
  const comum = { rotulo: campo.rotulo, obrigatorio: campo.obrigatorio, ajuda: campo.ajuda, erro };

  switch (campo.tipo) {
    case 'texto':
    case 'assinatura':
      return <Field {...comum}><Input value={valor ?? ''} onChange={(e) => onMudar(e.target.value)} readOnly={ro} maxLength={campo.max || (campo.tipo === 'texto' ? 500 : 200)} /></Field>;
    case 'texto_longo':
      return <Field {...comum}><Textarea rows={3} value={valor ?? ''} onChange={(e) => onMudar(e.target.value)} readOnly={ro} maxLength={campo.max || 5000} /></Field>;
    case 'data':
      return <Field {...comum}><Input type="date" value={valor ?? ''} onChange={(e) => onMudar(e.target.value)} readOnly={ro} /></Field>;
    case 'numero':
      return (
        <Field {...comum}>
          <Input
            type="number"
            inputMode="decimal"
            min={campo.min}
            max={campo.max}
            value={valor ?? ''}
            onChange={(e) => onMudar(e.target.value === '' ? null : Number(e.target.value))}
            readOnly={ro}
          />
        </Field>
      );
    case 'sim_nao':
      return (
        <Field {...comum}>
          <div className="flex gap-2" role="radiogroup">
            <Opcao tipo="radio" marcado={valor === true} desabilitado={ro} onClick={() => onMudar(valor === true ? null : true)}>Sim</Opcao>
            <Opcao tipo="radio" marcado={valor === false} desabilitado={ro} onClick={() => onMudar(valor === false ? null : false)}>Não</Opcao>
          </div>
        </Field>
      );
    case 'escala':
      return (
        <Field {...comum}>
          <div className="flex flex-wrap gap-1.5" role="radiogroup">
            {Array.from({ length: (campo.max ?? 10) - (campo.min ?? 0) + 1 }, (_, i) => (campo.min ?? 0) + i).map((n) => (
              <Opcao key={n} tipo="radio" marcado={valor === n} desabilitado={ro} onClick={() => onMudar(valor === n ? null : n)}>{n}</Opcao>
            ))}
          </div>
        </Field>
      );
    case 'escolha_unica': {
      const ehOutro = valor && typeof valor === 'object' && valor.valor === 'outro';
      return (
        <Field {...comum}>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5" role="radiogroup">
              {campo.opcoes.map((o) => (
                <Opcao key={o} tipo="radio" marcado={valor === o} desabilitado={ro} onClick={() => onMudar(valor === o ? null : o)}>{rotuloOpcao(o, campo)}</Opcao>
              ))}
              {campo.outro && (
                <Opcao tipo="radio" marcado={ehOutro} desabilitado={ro} onClick={() => onMudar(ehOutro ? null : { valor: 'outro', texto: '' })}>Outro</Opcao>
              )}
            </div>
            {ehOutro && <Input placeholder="Qual?" value={valor.texto} onChange={(e) => onMudar({ valor: 'outro', texto: e.target.value })} readOnly={ro} />}
          </div>
        </Field>
      );
    }
    case 'multipla_escolha': {
      const lista = Array.isArray(valor) ? valor : [];
      const outro = lista.find((x) => x && typeof x === 'object');
      const alternar = (o) => onMudar(lista.includes(o) ? lista.filter((x) => x !== o) : [...lista, o]);
      const mudarOutro = (texto) => onMudar([...lista.filter((x) => typeof x !== 'object'), ...(texto === null ? [] : [{ outro: texto }])]);
      return (
        <Field {...comum}>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              {campo.opcoes.map((o) => (
                <Opcao key={o} marcado={lista.includes(o)} desabilitado={ro} onClick={() => alternar(o)}>{rotuloOpcao(o, campo)}</Opcao>
              ))}
              {campo.outro && <Opcao marcado={Boolean(outro)} desabilitado={ro} onClick={() => mudarOutro(outro ? null : '')}>Outro</Opcao>}
            </div>
            {outro && <Input placeholder="Qual?" value={outro.outro} onChange={(e) => mudarOutro(e.target.value)} readOnly={ro} />}
          </div>
        </Field>
      );
    }
    case 'lista_itens': {
      const respostas = valor && typeof valor === 'object' ? valor : {};
      return (
        <Field {...comum}>
          <div className="overflow-x-auto rounded-lg border border-borda">
            <table className="w-full text-sm">
              <tbody>
                {campo.itens.map((item) => (
                  <tr key={item} className="border-b border-borda last:border-0 even:bg-superficie-2/50">
                    <th scope="row" className="px-3 py-1.5 text-left font-medium capitalize">{item}</th>
                    <td className="px-2 py-1.5">
                      <div className="flex flex-wrap justify-end gap-1">
                        {campo.opcoes.map((o) => (
                          <Opcao
                            key={o}
                            tipo="radio"
                            marcado={respostas[item] === o}
                            desabilitado={ro}
                            onClick={() => {
                              const novo = { ...respostas };
                              if (novo[item] === o) delete novo[item]; else novo[item] = o;
                              onMudar(novo);
                            }}
                          >
                            {rotuloOpcao(o, campo)}
                          </Opcao>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Field>
      );
    }
    default:
      return <Field {...comum} erro={`Tipo de campo desconhecido: ${campo.tipo}`}><Input readOnly value="" /></Field>;
  }
}
