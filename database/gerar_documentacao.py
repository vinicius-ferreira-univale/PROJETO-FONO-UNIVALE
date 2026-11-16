"""Gera database/dicionario-de-dados.md e database/der.mmd a partir de database/01_schema.sql.

Uso (na raiz do projeto):  python database/gerar_documentacao.py
Só lê o schema e escreve os dois arquivos; não acessa o banco.
"""
import io, re, sys, os

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sql = io.open(os.path.join(raiz, 'database', '01_schema.sql'), encoding='utf-8').read()

# ---------------------------------------------------------------- parse
tabelas = {}  # nome -> dict
ordem = []
for m in re.finditer(r'((?:--[^\n]*\n)*)CREATE TABLE (\w+) \((.*?)\n\);', sql, re.S):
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

for m in re.finditer(r'ALTER TABLE (\w+)\s+ADD CONSTRAINT (\w+)\s+FOREIGN KEY \((\w+)\)\s+REFERENCES (\w+)\s*\((\w+)\)\s+ON DELETE (SET NULL|\w+)\s+ON UPDATE (\w+)', sql):
    tab, nome, col, rt, rc, od, ou = m.groups()
    tabelas[tab]['fk'].append(dict(nome=nome, col=col, rt=rt, rc=rc, od=od, ou=ou))

views = []
for m in re.finditer(r'((?:--[^\n]*\n)*)CREATE VIEW (\w+) AS', sql):
    c = ' '.join(l.strip('- ').strip() for l in m.group(1).splitlines() if l.strip('- ').strip() and not set(l.strip('- ')) <= set('=-'))
    views.append((m.group(2), c))

# ---------------------------------------------------------------- dicionário
grupos = [
    ('Pessoas e acesso', ['PESSOAS', 'PROFESSORES', 'ALUNOS', 'FUNCIONARIOS', 'PACIENTES', 'RESPONSAVEIS', 'RESPONSAVEIS_PACIENTES', 'PERFIS', 'PERMISSOES', 'PERFIS_PERMISSOES']),
    ('Acadêmico', ['PERIODOS_LETIVOS', 'GRUPOS', 'MATRICULAS']),
    ('Pacientes e atendimentos', ['PACIENTES_ALUNOS', 'PACIENTES_SITUACOES_HISTORICOS', 'CLINICAS', 'ATENDIMENTOS', 'ATENDIMENTOS_CLINICAS', 'ATENDIMENTOS_PARTICIPANTES']),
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
    'PERIODOS_LETIVOS': 'Semestres (ex.: 2026/2).',
    'GRUPOS': 'Grupos de alunos (só organização).',
    'MATRICULAS': 'Aluno em um grupo num período; um grupo ATIVO por aluno por período.',
    'PACIENTES_ALUNOS': 'Aluno responsável pelo paciente, com histórico; um atual por paciente.',
    'PACIENTES_SITUACOES_HISTORICOS': 'Mudanças de situação do paciente, com motivo e quem fez.',
    'CLINICAS': 'Áreas de atendimento ("exames").',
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
w('> **Gerado a partir de [01_schema.sql](01_schema.sql)**, que é a fonte da verdade. Ao mudar o schema (migração), gere de novo.')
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
w('## Tabelas')
for t in sorted(ordem):
    d = tabelas[t]
    w(); w(f'### {t}'); w(); w(descr[t]); w()
    w('| Coluna | Tipo | Nulo | Padrão / extra | Observação |'); w('|---|---|---|---|---|')
    fkcols = {f['col']: f for f in d['fk']}
    for c in d['cols']:
        chave = 'PK' if c['pk'] else ('FK' if c['nome'] in fkcols else '')
        nome = f"`{c['nome']}`" + (f' **{chave}**' if chave else '')
        w(f"| {nome} | {c['tipo']} | {c['nulo']} | {c['padrao']} | {c['coment']} |")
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
w('%% Gerado a partir de 01_schema.sql — não editar à mão.')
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
