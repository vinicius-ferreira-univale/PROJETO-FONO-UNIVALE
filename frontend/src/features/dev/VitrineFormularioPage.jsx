import { useState } from 'react';
import { Card, CardBody, CardHeader, Checkbox, PageHeader } from '../../components/ui';
import { FormularioAnamnese } from '../anamneses/FormularioAnamnese';

// Só em desenvolvimento (/vitrine/formulario): um formulário de demonstração com todos os tipos de campo,
// para conferir o motor antes de os formulários reais serem transcritos (etapas 7.9–7.13). NÃO é um formulário da clínica.
const DEMO = {
  tipo: 'DEMONSTRACAO',
  versao: '0.0',
  secoes: [
    {
      id: 'identificacao',
      titulo: '1. Identificação (demonstração)',
      campos: [
        { id: 'nome', rotulo: 'Nome', tipo: 'texto', somenteLeitura: true },
        { id: 'nascimento', rotulo: 'Data de nascimento', tipo: 'data' },
        { id: 'queixa', rotulo: 'Queixa principal', tipo: 'texto_longo', obrigatorio: true },
        { id: 'peso', rotulo: 'Peso ao nascer (g)', tipo: 'numero', min: 0, max: 7000 },
      ],
    },
    {
      id: 'habitos',
      titulo: '2. Hábitos (demonstração)',
      campos: [
        { id: 'chupeta', rotulo: 'Usa chupeta?', tipo: 'sim_nao' },
        { id: 'escolaridade', rotulo: 'Escolaridade', tipo: 'escolha_unica', opcoes: ['fundamental', 'medio', 'superior'], outro: true },
        { id: 'habitos_vocais', rotulo: 'Hábitos vocais', tipo: 'multipla_escolha', opcoes: ['grita', 'pigarreia', 'tosse', 'fala_muito'], outro: true },
        { id: 'desconforto', rotulo: 'Desconforto ao falar', tipo: 'escala', min: 0, max: 10 },
      ],
    },
    {
      id: 'fonologia',
      titulo: '3. Nomeação de figuras (demonstração)',
      campos: [
        { id: 'figuras', rotulo: 'Figuras', tipo: 'lista_itens', itens: ['palhaço', 'xícara', 'igreja', 'boneca'], opcoes: ['acerto', 'troca', 'omissão'] },
        { id: 'assinatura', rotulo: 'Acadêmico responsável', tipo: 'assinatura' },
      ],
    },
  ],
};

export default function VitrineFormularioPage() {
  const [resposta, setResposta] = useState({ nome: 'Paciente Fictício' });
  const [leitura, setLeitura] = useState(false);
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <PageHeader titulo="Motor de formulário (demonstração)" descricao="Só em desenvolvimento. Não é um formulário da clínica." />
      <Checkbox rotulo="Somente leitura" checked={leitura} onChange={(e) => setLeitura(e.target.checked)} />
      <FormularioAnamnese esquema={DEMO} resposta={resposta} onMudar={setResposta} somenteLeitura={leitura} erros={{ 'resposta.queixa': resposta.queixa ? undefined : 'Exemplo de erro vindo da API.' }} />
      <Card>
        <CardHeader titulo="Resposta (como vai para a API)" />
        <CardBody><pre className="overflow-x-auto text-xs">{JSON.stringify(resposta, null, 2)}</pre></CardBody>
      </Card>
    </main>
  );
}
