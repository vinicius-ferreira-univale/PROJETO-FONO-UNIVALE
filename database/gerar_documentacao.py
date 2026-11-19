"""Gera database/dicionario-de-dados.md e database/der.mmd a partir de database/01_schema.sql
MAIS as migrações já executadas (database/migrations/APPROVED/, na ordem do número).

Uso (na raiz do projeto):  python database/gerar_documentacao.py
Só lê os arquivos SQL e escreve os dois documentos; não acessa o banco.
As migrações podem ter: CREATE TABLE, ALTER TABLE … ADD COLUMN / MODIFY / DROP CHECK / ADD CONSTRAINT (CHECK, UNIQUE, FK).
"""
import io, re, sys, os

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sql = io.open(os.path.join(raiz, 'database', '01_schema.sql'), encoding='utf-8').read()
pasta_migracoes = os.path.join(raiz, 'database', 'migrations', 'APPROVED')
migracoes = sorted(f for f in os.listdir(pasta_migracoes) if re.match(r'^\d{3}_.*\.sql$', f))
for _m in migracoes:
    sql += '\n' + io.open(os.path.join(pasta_migracoes, _m), encoding='utf-8').read()
# Versão sem comentários (as migrações trazem SQL de reversão comentado, que não pode ser aplicado).
sql_sem_comentarios = re.sub(r'--[^\n]*', '', sql)

# ---------------------------------------------------------------- parse
tabelas = {}  # nome -> dict
ordem = []
def coluna(txt, comentario=''):
    mm = re.match(r'(\w+)\s+(.*)$', txt)
    col, resto = mm.group(1), mm.group(2)
    pk = 'PRIMARY KEY' in resto
    gerada = 'GENERATED' in resto
    mt = re.match(r'([A-Z]+(?:\(\d+(?:,\d+)?\))?)', resto)
    if not mt:
        raise SystemExit('Coluna não reconhecida: ' + repr(txt))
    nulo = 'não' if ('NOT NULL' in resto or pk) else 'sim'
    padrao = ''
    md = re.search(r"DEFAULT ('[^']*'|\w+(?: ON UPDATE \w+)?)", resto)
    if md:
        padrao = md.group(1)
    if 'AUTO_INCREMENT' in resto:
        padrao = 'auto_increment'
    if gerada:
        padrao = f"gerada: `{re.search(r'AS \((.*)\) STORED', resto).group(1)}`"
    return dict(nome=col, tipo=mt.group(1), nulo=nulo, pk=pk, padrao=padrao, coment=comentario)


def itens_nivel0(texto):
    itens, nivel, atual = [], 0, ''
    for ch in texto:
        if ch == '(':
            nivel += 1
        elif ch == ')':
            nivel -= 1
        if ch == ',' and nivel == 0:
            itens.append(atual); atual = ''
        else:
            atual += ch
    itens.append(atual)
    return [' '.join(x.strip() for x in it.strip().splitlines() if x.strip()) for it in itens]


for m in re.finditer(r'((?:--[^\n]*\n)*)CREATE TABLE (\w+) \((.*?)\n\)[^;]*;', sql, re.S):
    coment, nome, corpo = m.group(1), m.group(2), m.group(3)
    t = {'cols': [], 'uk': [], 'chk': [], 'idx': [], 'fk': [], 'coment': []}
    for l in coment.splitlines():
        l = l.strip('- ').strip()
        if l and not set(l) <= set('-='):
            t['coment'].append(l)
    # comentário de fim de linha pertence à coluna da linha (vem depois da vírgula)
    coment_col = {}
    for l in corpo.splitlines():
        mc = re.match(r'\s*(\w+)\s+[A-Z].*?--\s*(.*)$', l)
        if mc:
            coment_col[mc.group(1)] = mc.group(2).strip()
    corpo = re.sub(r'--[^\n]*', '', corpo)
    # quebra o corpo em itens de nível 0 (separados por vírgula fora de parênteses)
    itens, nivel, atual = [], 0, ''
    for ch in corpo:
        if ch == '(':
            nivel += 1
        elif ch == ')':
            nivel -= 1
        if ch == ',' and nivel == 0:
            itens.append(atual); atual = ''
        else:
            atual += ch
    itens.append(atual)
    for it in itens:
        txt = ' '.join(x.strip() for x in it.strip().splitlines() if x.strip())
        comentario = coment_col.get(txt.split(' ')[0], '') if txt else ''
        if not txt:
            continue
        if txt.startswith('CONSTRAINT'):
            mm = re.match(r'CONSTRAINT (\w+)\s+(UNIQUE|CHECK)\s*\((.*)\)$', txt)
            if not mm:
                raise SystemExit('Constraint não reconhecida: ' + repr(txt))
            if mm.group(2) == 'UNIQUE':
                t['uk'].append((mm.group(1), mm.group(3)))
            else:
                t['chk'].append((mm.group(1), re.sub(r'\s+', ' ', mm.group(3))))
        elif txt.startswith('INDEX'):
            mm = re.match(r'INDEX (\w+) \((.*)\)', txt)
            t['idx'].append((mm.group(1), mm.group(2)))
        else:
            mm = re.match(r'(\w+)\s+(.*)$', txt)
            col, resto = mm.group(1), mm.group(2)
            pk = 'PRIMARY KEY' in resto
            gerada = 'GENERATED' in resto
            mt = re.match(r'([A-Z]+(?:\(\d+(?:,\d+)?\))?)', resto)
            if not mt:
                raise SystemExit('Coluna não reconhecida: ' + repr(txt))
            tipo = mt.group(1)
            nulo = 'não' if ('NOT NULL' in resto or pk) else 'sim'
            padrao = ''
            md = re.search(r"DEFAULT ('[^']*'|\w+(?: ON UPDATE \w+)?)", resto)
            if md:
                padrao = md.group(1)
            if 'AUTO_INCREMENT' in resto:
                padrao = 'auto_increment'
            if gerada:
                expr = re.search(r'AS \((.*)\) STORED', resto).group(1)
                padrao = f'gerada: `{expr}`'
            t['cols'].append(dict(nome=col, tipo=tipo, nulo=nulo, pk=pk, padrao=padrao, coment=comentario))
    tabelas[nome] = t
    ordem.append(nome)

# Alterações das migrações, na ordem em que aparecem (colunas novas/alteradas, CHECKs trocados, UNIQUE).
for m in re.finditer(r'ALTER TABLE (\w+)\s+(.*?);', sql_sem_comentarios, re.S):
    tab, corpo = m.group(1), m.group(2)
    t = tabelas.get(tab)
    if not t:
        continue
    for it in itens_nivel0(corpo):
        if not it:
            continue
        ma = re.match(r'ADD COLUMN (.*?)(?: AFTER (\w+))?$', it)
        if ma:
            nova = coluna(ma.group(1))
            pos = next((i + 1 for i, c in enumerate(t['cols']) if c['nome'] == ma.group(2)), len(t['cols']))
            t['cols'].insert(pos, nova)
            continue
        mm = re.match(r'MODIFY (?:COLUMN )?(\w+) (.*)$', it)
        if mm:
            nova = coluna(f'{mm.group(1)} {mm.group(2)}')
            for i, c in enumerate(t['cols']):
                if c['nome'] == nova['nome']:
                    nova['coment'] = c['coment']
                    t['cols'][i] = nova
            continue
        md = re.match(r'DROP CHECK (\w+)$', it)
        if md:
            t['chk'] = [c for c in t['chk'] if c[0] != md.group(1)]
            continue
        mc = re.match(r'ADD CONSTRAINT (\w+)\s+(CHECK|UNIQUE)\s*\((.*)\)$', it)
        if mc:
            (t['chk'] if mc.group(2) == 'CHECK' else t['uk']).append((mc.group(1), re.sub(r'\s+', ' ', mc.group(3))))

# Um ALTER TABLE pode trazer várias FKs separadas por vírgula (ex.: migração 009): lê todas do comando.
for m in re.finditer(r'ALTER TABLE (\w+)\s+(ADD CONSTRAINT \w+\s+FOREIGN KEY[^;]*);', sql_sem_comentarios):
    tab = m.group(1)
    for f in re.finditer(r'ADD CONSTRAINT (\w+)\s+FOREIGN KEY \((\w+)\)\s+REFERENCES (\w+)\s*\((\w+)\)\s+ON DELETE (SET NULL|\w+)\s+ON UPDATE (\w+)', m.group(2)):
        nome, col, rt, rc, od, ou = f.groups()
        tabelas[tab]['fk'].append(dict(nome=nome, col=col, rt=rt, rc=rc, od=od, ou=ou))

views = []
for m in re.finditer(r'((?:--[^\n]*\n)*)CREATE VIEW (\w+) AS', sql):
    c = ' '.join(l.strip('- ').strip() for l in m.group(1).splitlines() if l.strip('- ').strip() and not set(l.strip('- ')) <= set('=-'))
    views.append((m.group(2), c))

# ---------------------------------------------------------------- dicionário
grupos = [
    ('Pessoas e acesso', ['PESSOAS', 'PROFESSORES', 'ALUNOS', 'FUNCIONARIOS', 'PACIENTES', 'RESPONSAVEIS', 'RESPONSAVEIS_PACIENTES', 'PERFIS', 'PERMISSOES', 'PERFIS_PERMISSOES', 'PESSOAS_PERFIS']),
    ('Acadêmico', ['PERIODOS_LETIVOS', 'GRUPOS', 'MATRICULAS']),
    ('Pacientes e atendimentos', ['PACIENTES_ALUNOS', 'PACIENTES_SITUACOES_HISTORICOS', 'CLINICAS', 'EXAMES', 'CLINICAS_EXAMES', 'ATENDIMENTOS', 'ATENDIMENTOS_CLINICAS', 'ATENDIMENTOS_PARTICIPANTES']),
    ('Documentos clínicos', ['EVOLUCOES', 'EVOLUCOES_HISTORICOS', 'MODELOS_TEXTO', 'PTDS', 'PTGS', 'ANAMNESES']),
    ('Sistema', ['CONFIGURACOES', 'ATENDIMENTOS_PASTAS_DRIVE', 'NOTIFICACOES', 'NOTIFICACOES_LEITURAS', 'LOGS_AUDITORIA']),
]
descr = {
    'PESSOAS': 'Dados comuns de todas as pessoas; `tipo_pessoa` define a única categoria.',
    'PROFESSORES': 'Professores (login). `coordenador = 1` soma o perfil COORDENADOR.',
    'ALUNOS': 'Alunos extensionistas (login).',
    'FUNCIONARIOS': 'Secretária e demais colaboradores (login).',
    'PACIENTES': 'Prontuário, local físico, CNS e situação clínica.',
    'RESPONSAVEIS': 'Responsáveis por pacientes (nome, CPF e WhatsApp vêm de `PESSOAS`).',
    'RESPONSAVEIS_PACIENTES': 'Responsável ↔ paciente (N:N), com grau de parentesco.',
    'PERFIS': 'Perfis de acesso: PROFESSOR, COORDENADOR, ALUNO, FUNCIONARIO.',
    'PERMISSOES': 'Catálogo de ações com código fixo.',
    'PERFIS_PERMISSOES': 'Permissões de cada perfil, com escopo TODOS/VINCULADOS. Sem linha = negado.',
    'PESSOAS_PERFIS': 'Perfis extras dados a uma pessoa (ex.: TECNICO), somados ao perfil da categoria. Só por SQL (migração 009).',
    'PERIODOS_LETIVOS': 'Semestres (ex.: 2026/2).',
    'GRUPOS': 'Grupos de alunos (só organização).',
    'MATRICULAS': 'Aluno em um grupo num período; um grupo ATIVO por aluno por período.',
    'PACIENTES_ALUNOS': 'Aluno responsável pelo paciente, com histórico; um atual por paciente.',
    'PACIENTES_SITUACOES_HISTORICOS': 'Mudanças de situação do paciente, com motivo e quem fez.',
    'CLINICAS': 'Áreas de atendimento (Voz, Linguagem Infantil…).',
    'EXAMES': 'Catálogo de exames/avaliações (migração 003); nunca apagado, só inativado.',
    'CLINICAS_EXAMES': 'Exames que cada clínica oferece (N:N, migração 003).',
    'ATENDIMENTOS': 'A consulta: paciente, data/hora agendada e real, situação, falta.',
    'ATENDIMENTOS_CLINICAS': 'Clínicas envolvidas no atendimento (N:N).',
    'ATENDIMENTOS_PARTICIPANTES': 'Equipe do atendimento (aluno ou professor); um SUPERVISIONOU por atendimento.',
    'EVOLUCOES': 'Evolução do atendimento (1:1), com aprovação.',
    'EVOLUCOES_HISTORICOS': 'Textos anteriores da evolução.',
    'MODELOS_TEXTO': 'Textos-padrão que viram botões na tela da evolução.',
    'PTDS': 'Planejamento Terapêutico Diário (1 por atendimento), duas aprovações.',
    'PTGS': 'Planejamento Terapêutico Geral (1 por paciente).',
    'ANAMNESES': 'As 4 anamneses/triagens; resposta em JSON + versão do formulário.',
    'CONFIGURACOES': 'Chave/valor (ex.: `drive_pasta_raiz_id`, `vivver_url`).',
    'ATENDIMENTOS_PASTAS_DRIVE': 'Pasta do Drive de cada atendimento, com sequência por paciente.',
    'NOTIFICACOES': 'Quadro de avisos (geral ou para um perfil).',
    'NOTIFICACOES_LEITURAS': 'Quem já leu cada aviso.',
    'LOGS_AUDITORIA': 'Trilha de auditoria (LGPD), com o antes e o depois em JSON.',
}
assert set(sum((g[1] for g in grupos), [])) == set(ordem), set(ordem) ^ set(sum((g[1] for g in grupos), []))

o = io.StringIO()
w = lambda s='': o.write(s + '\n')
w('# Dicionário de dados')
w()
w('> **Gerado a partir de [01_schema.sql](01_schema.sql) + migrações executadas** (`migrations/APPROVED/`: ' + ', '.join(m[:3] for m in migracoes) + '). Não editar à mão: depois de cada migração executada, rode `python database/gerar_documentacao.py`.')
w('> Diagrama: [der.mmd](der.mmd). Regras de negócio de cada tabela: [docs/modulos/](../docs/modulos/). Índice geral: [docs/SPEC.md](../docs/SPEC.md).')
w()
w('## Visão por grupos')
for g, ts in grupos:
    w(); w(f'### {g}'); w('| Tabela | Para que serve |'); w('|---|---|')
    for t in ts:
        w(f'| [`{t}`](#{t.lower()}) | {descr[t]} |')
w(); w('### Views'); w('| View | Para que serve |'); w('|---|---|')
for v, c in views:
    w(f'| `{v}` | {c} |')
w()
w('Todos os documentos clínicos (`EVOLUCOES`, `PTDS`, `PTGS`, `ANAMNESES`) têm as mesmas colunas de controle: `situacao`, `id_pessoa_criacao`, '
  '`data_hora_criacao`, `id_pessoa_ultima_alteracao`, `data_hora_ultima_alteracao`, `id_professor_aprovacao`, `data_hora_aprovacao`.')
w()
w('## Convenções do modelo')
w()
w('- Tabelas no plural em MAIÚSCULAS; atributos no singular em minúsculas; palavras separadas por `_`.')
w('- PK simples `INT AUTO_INCREMENT` chamada `id_<tabela no singular>`; **sem chaves compostas** (associativas têm PK própria + `UNIQUE` no par).')
w('- FK com o nome da PK referenciada; papéis com sufixo (`id_pessoa_criacao`, `id_professor_aprovacao`).')
w('- Constraints: `uk_<tabela>_*`, `chk_<tabela>_*`, `fk_<tabela>_<referência>[_papel]`, `idx_<tabela>_*`.')
w('- `situacao` em VARCHAR com CHECK, em vez de ENUM. Data e hora em `DATETIME` com prefixo `data_hora_`; só data em `DATE` com prefixo `data_`.')
w('- Exclusão de dados clínicos bloqueada com `ON DELETE RESTRICT`. Colunas usadas em CHECK ou em coluna gerada usam `ON UPDATE RESTRICT` (exigência do MySQL; as PKs não mudam).')
w('- "No máximo um X por Y" usa **coluna gerada + UNIQUE**: vale NULL quando a regra não se aplica, e o UNIQUE aceita vários NULL.')
w('- Garantias que ficam na API (o banco não cobre): o subtipo bate com `PESSOAS.tipo_pessoa` (RN01); pasta do Drive e anamnese são do mesmo paciente do atendimento (RN43); e-mail de login único entre categorias (RN04).')
w()
# ---------------------------------------------------------------- descrição de cada coluna
# Ordem: comentário no SQL > PK > FK (com papel) > valores do CHECK > glossário abaixo.
papel = {
    'criacao': 'quem criou', 'ultima_alteracao': 'quem fez a última alteração', 'alteracao': 'quem alterou',
    'aprovacao': 'professor que aprovou', 'inativacao': 'quem inativou', 'registro': 'usuário que registrou', 'situacao': 'quem registrou a falta ou o cancelamento',
    'autor': 'autor do aviso', 'destino': 'perfil que recebe o aviso; NULL = todos',
}
glossario = {
    'instagram': 'Usuário do Instagram, sem o @ (migração 006).',
    'motivo_inativacao': 'Por que a anamnese foi inativada (obrigatório quando INATIVO; migração 006).',
    'data_hora_inativacao': 'Quando a anamnese foi inativada (migração 006).',
    'exame': 'Nome do exame (único).',
    'descricao': 'Descrição ou protocolo, para orientar os alunos.',
    'acao': 'Ação auditada: INSERT, UPDATE, DELETE, LOGIN, VIEW, MIDIA_ENVIADA.',
    'alteracao': 'Alterações encontradas, em lista numerada (coluna "Alteração" do formulário).',
    'objetivo_especifico': 'Objetivos específicos, em lista numerada (coluna do formulário).',
    'estrategia': 'Estratégias, em lista numerada; cada item indica a(s) alteração(ões) que atende.',
    'referencia': 'Referências bibliográficas do planejamento.',
    'resultado': 'Resultado da sessão, preenchido após o atendimento; define a fase do PTD.',
    'aluno_ativo': 'Igual a `id_aluno` quando a matrícula está ATIVA; NULL nos demais casos (garante um grupo ativo por período).',
    'paciente_atual': 'Igual a `id_paciente` quando o vínculo é o atual; NULL nos demais (garante um responsável atual).',
    'responsavel_unico': 'Igual a `id_atendimento` quando é SUPERVISIONOU; NULL nos demais (garante um supervisor por atendimento).',
    'autor_evolucao': '1 = este participante escreveu a evolução.',
    'clinica': 'Nome da clínica (ex.: Voz, Linguagem Infantil).',
    'cod_prontuario': 'Código do prontuário do paciente.',
    'local_fisico_prontuario': 'Onde fica o prontuário em papel.',
    'codigo': 'Código fixo usado pelo sistema.',
    'coordenador': '1 = professor coordenador (soma o perfil COORDENADOR).',
    'cpf': 'CPF só com números (11 dígitos); único por categoria de pessoa.',
    'dado_anterior': 'Registro antes da alteração (JSON).',
    'dado_posterior': 'Registro depois da alteração (JSON).',
    'data_avaliacao': 'Data da avaliação.',
    'data_inicio': 'Início da vigência.',
    'data_fim': 'Fim da vigência; NULL enquanto vigente.',
    'data_nascimento': 'Data de nascimento (idade é calculada).',
    'data_hora': 'Data e hora do registro.',
    'data_hora_agendada': 'Data e hora marcadas para o atendimento.',
    'data_hora_atendimento': 'Data e hora em que o atendimento de fato ocorreu.',
    'data_hora_alteracao': 'Quando foi alterado.',
    'data_hora_concessao': 'Quando o perfil foi concedido.',
    'id_perfil': 'Perfil (`PERFIS`).',
    'data_hora_aprovacao': 'Quando foi aprovado.',
    'data_hora_cadastro': 'Quando foi cadastrado.',
    'data_hora_criacao': 'Quando foi criado.',
    'data_hora_leitura': 'Quando a pessoa leu o aviso.',
    'data_hora_registro': 'Quando foi registrado.',
    'data_hora_situacao': 'Quando a falta ou o cancelamento foi registrado.',
    'data_hora_ultima_alteracao': 'Quando foi a última alteração.',
    'descricao': 'Descrição para as telas.',
    'diagnostico_fonoaudiologico': 'Diagnóstico fonoaudiológico (cabeçalho do PTD).',
    'drive_folder_id': 'ID da pasta no Google Drive.',
    'drive_folder_url': 'Link da pasta no Google Drive.',
    'email': 'E-mail de contato (não é o login).',
    'email_login': 'E-mail usado para entrar no sistema.',
    'encaminhado_por': 'Quem encaminhou o paciente.',
    'grau_parentesco': 'Ex.: Mãe, Pai, Avó.',
    'grupo': 'Nome do grupo (ex.: GP 1).',
    'hipotese_diagnostica': 'Hipótese diagnóstica (cabeçalho do PTG).',
    'id_ref': 'ID do registro de origem (junto com `tabela_ref`).',
    'id_registro': 'ID do registro auditado (junto com `tabela`).',
    'ip': 'Endereço IP de quem fez a ação.',
    'mensagem': 'Texto do aviso.',
    'modulo': 'Módulo do sistema ao qual a permissão pertence.',
    'motivo': 'Motivo da mudança.',
    'motivo_alteracao': 'Motivo da troca de aluno responsável.',
    'nome_botao': 'Texto do botão na tela da evolução.',
    'nome_completo': 'Nome completo.',
    'nome_pasta': 'Nome da pasta: `<sequência>_<data>_<paciente>`.',
    'observacao': 'Observação livre.',
    'ordem': 'Posição do botão na tela (crescente).',
    'periodo': 'Identificação do semestre (ex.: 2026/2).',
    'queixa_principal': 'Queixa principal (comum aos 4 formulários).',
    'ra': 'Registro acadêmico do aluno.',
    'registro_crfa': 'Registro no Conselho Regional de Fonoaudiologia.',
    'responsavel_atual': '1 = vínculo atual; 0 = encerrado.',
    'resposta': 'Respostas do formulário em JSON, com as chaves do esquema da versão usada.',
    'senha_hash': 'Hash da senha (bcrypt); nunca a senha.',
    'sequencia': 'Número da pasta na linha do tempo do paciente (1, 2, 3…).',
    'situacao_anterior': 'Situação antes da mudança.',
    'situacao_nova': 'Situação depois da mudança.',
    'tabela': 'Tabela auditada.',
    'tabela_ref': 'Tabela do registro de origem.',
    'telefone': 'Telefone de contato.',
    'texto': 'Texto.',
    'texto_anterior': 'Texto da evolução antes da alteração.',
    'tipo_evento': 'Tipo do evento (ex.: PTD_CRIADO, AVISO_MANUAL).',
    'ultimo_acesso': 'Data e hora do último login.',
    'usa_escopo': '1 = ação sobre paciente, aceita escopo TODOS/VINCULADOS.',
    'valor': 'Valor da configuração.',
    'chave': 'Nome da configuração.',
    'versao_formulario': 'Versão do esquema do formulário usada no preenchimento.',
    'whatsapp': 'WhatsApp de contato.',
    'cargo': 'Cargo (ex.: SECRETÁRIA).',
    'cns': 'Cartão Nacional de Saúde (opcional).',
    'falta_justificada': 'Só quando FALTOU: 1 = justificada, 0 = não justificada.',
    'justificativa_situacao': 'Motivo da falta ou do cancelamento.',
}

def descrever(t, c, d):
    nome = c['nome']
    if c['coment'] and nome not in glossario:
        return c['coment']
    if c['pk']:
        return 'Identificador do registro.'
    fk = next((f for f in d['fk'] if f['col'] == nome), None)
    if fk:
        sufixo = nome[len(fk['rc']) + 1:] if nome.startswith(fk['rc'] + '_') else ''
        texto = f"`{fk['rt']}`" + (f" — {papel.get(sufixo, sufixo.replace('_', ' '))}" if sufixo else '')
        return texto + '.'
    for _, regra in d['chk']:
        mm = re.match(rf"{nome} IN \((.*)\)$", regra.strip())
        if mm:
            valores = ', '.join(v.strip(" '") for v in mm.group(1).split(','))
            return f'Valores: {valores}.'
    return glossario.get(nome, c['coment'])

sem_descricao = sorted({(t, c['nome']) for t in ordem for c in tabelas[t]['cols'] if not descrever(t, c, tabelas[t])})
if sem_descricao:
    raise SystemExit('Colunas sem descrição (completar o glossário): ' + ', '.join(f'{t}.{c}' for t, c in sem_descricao))

w('## Tabelas')
for t in sorted(ordem):
    d = tabelas[t]
    w(); w(f'### {t}'); w(); w(descr[t]); w()
    w('| Coluna | Tipo | Nulo | Padrão / extra | Observação |'); w('|---|---|---|---|---|')
    fkcols = {f['col']: f for f in d['fk']}
    for c in d['cols']:
        chave = 'PK' if c['pk'] else ('FK' if c['nome'] in fkcols else '')
        nome = f"`{c['nome']}`" + (f' **{chave}**' if chave else '')
        w(f"| {nome} | {c['tipo']} | {c['nulo']} | {c['padrao']} | {descrever(t, c, d)} |")
    if d['fk']:
        w(); w('**Chaves estrangeiras**'); w()
        for f in d['fk']:
            w(f"- `{f['col']}` → `{f['rt']}.{f['rc']}` (ON DELETE {f['od']}, ON UPDATE {f['ou']}) — `{f['nome']}`")
    if d['uk']:
        w(); w('**Unicidade**'); w()
        for n, c in d['uk']:
            w(f'- `{n}`: ({c})')
    if d['chk']:
        w(); w('**Regras (CHECK)**'); w()
        for n, c in d['chk']:
            w(f'- `{n}`: `{c}`')
    if d['idx']:
        w(); w('**Índices**'); w()
        for n, c in d['idx']:
            w(f'- `{n}`: ({c})')
io.open(os.path.join(raiz, 'database', 'dicionario-de-dados.md'), 'w', encoding='utf-8', newline='\n').write(o.getvalue())

# ---------------------------------------------------------------- DER (Mermaid)
o = io.StringIO()
w('%% Gerado a partir de 01_schema.sql + migrações executadas (migrations/APPROVED/) — não editar à mão.')
w('erDiagram')
for t in ordem:
    for f in tabelas[t]['fk']:
        if f['rt'] == 'PESSOAS' and f['col'] != 'id_pessoa':
            continue  # quem criou/alterou: polui o diagrama; está no dicionário
        col = next(c for c in tabelas[t]['cols'] if c['nome'] == f['col'])
        unico = any(u[1].strip() == f['col'] for u in tabelas[t]['uk'])
        lado_esq = '||' if col['nulo'] == 'não' else '|o'
        lado_dir = 'o|' if unico else 'o{'
        rot = f['col'].replace('id_', '', 1)
        w(f'    {f["rt"]} {lado_esq}--{lado_dir} {t} : "{rot}"')
w()
for t in ordem:
    d = tabelas[t]
    fkcols = {f['col'] for f in d['fk']}
    ukcols = {u[1].strip() for u in d['uk'] if ',' not in u[1]}
    w(f'    {t} {{')
    for c in d['cols']:
        marca = 'PK' if c['pk'] else ('FK' if c['nome'] in fkcols else ('UK' if c['nome'] in ukcols else ''))
        tipo = re.match(r'[A-Z]+', c['tipo']).group(0).lower()
        w(f"        {tipo} {c['nome']}{' ' + marca if marca else ''}")
    w('    }')
io.open(os.path.join(raiz, 'database', 'der.mmd'), 'w', encoding='utf-8', newline='\n').write(o.getvalue())
print('tabelas', len(ordem), 'fks', sum(len(t['fk']) for t in tabelas.values()), 'views', len(views))
