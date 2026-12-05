# Como rodar o APP FONO no seu computador

> Passo a passo do zero: do arquivo `.zip` até o sistema aberto no navegador.
> Siga **na ordem**, um item de cada vez. Tempo total: cerca de 30 a 40 minutos na primeira vez.
> Todos os dados são **fictícios** (nenhum paciente real — LGPD).

---

## Parte 1 — Instalar os programas (só uma vez)

Instale os três programas abaixo. Se já tiver algum, confira a versão.

| # | Programa | Versão | Onde baixar |
|---|---|---|---|
| 1 | **Node.js** | 22 ou mais nova (versão "LTS") | <https://nodejs.org> |
| 2 | **MySQL Server + MySQL Workbench** | 8.0.19 ou mais nova | <https://dev.mysql.com/downloads/installer/> |
| 3 | **Visual Studio Code** | qualquer recente | <https://code.visualstudio.com> |

- [ ] **1.1** Instale o **Node.js** clicando em "Next" até o fim (deixe as opções marcadas).
- [ ] **1.2** Instale o **MySQL**: escolha o tipo "Developer Default" (ou "Server + Workbench").
- [ ] **1.3** Durante a instalação do MySQL, ele pede uma **senha para o usuário `root`**. **Anote essa senha**: ela será usada na Parte 5.
- [ ] **1.4** Instale o **VS Code**.

---

## Parte 2 — Descompactar o projeto

O VS Code e o Node **não conseguem trabalhar dentro do `.zip`**. É preciso extrair os arquivos primeiro.

- [ ] **2.1** Salve o arquivo `.zip` recebido numa pasta fácil, por exemplo `Documentos`.
- [ ] **2.2** Clique com o **botão direito** no `.zip` → **Extrair tudo…** → **Extrair**.
- [ ] **2.3** Abra a pasta extraída e confira: **dentro dela** devem aparecer `backend`, `frontend`, `database`, `docs` e o arquivo `package.json`.

> Se aparecer só **uma pasta** com o nome do projeto, entre nela: a pasta certa é a que tem o `package.json`.

---

## Parte 3 — Abrir o projeto no VS Code

- [ ] **3.1** Abra o VS Code.
- [ ] **3.2** Menu **File → Open Folder…** (Arquivo → Abrir Pasta…).
- [ ] **3.3** Escolha a pasta do item 2.3 (a que tem o `package.json`) e clique em **Selecionar pasta**.
- [ ] **3.4** Se perguntar "Do you trust the authors?", clique em **Yes, I trust the authors**.
- [ ] **3.5** Abra o terminal: menu **Terminal → New Terminal** (ou `Ctrl + '`). Ele aparece na parte de baixo.
- [ ] **3.6** No terminal, digite e aperte Enter:

```bash
node -v
```

Deve aparecer `v22...` (ou maior). Se der erro, veja **Problemas comuns** no fim.

---

## Parte 4 — Criar o banco de dados

São **dois arquivos**, executados **uma única vez**, nesta ordem, no MySQL Workbench.

- [ ] **4.1** Abra o **MySQL Workbench** e clique na conexão **Local instance** (digite a senha do `root` do item 1.3).
- [ ] **4.2** Menu **File → Open SQL Script…** e abra o arquivo do projeto:
  `database/instalacao/01_banco_completo.sql`
- [ ] **4.3** Clique no **raio** ⚡ (o primeiro, "Execute") **sem selecionar nenhum texto**. Espere terminar.
- [ ] **4.4** Repita com o segundo arquivo: **File → Open SQL Script…** →
  `database/instalacao/02_dados_apresentacao.sql` → raio ⚡.
- [ ] **4.5** Confira se deu certo: na lateral esquerda (**Schemas**), clique no botão de atualizar 🔄. Deve aparecer o banco **`clinica_fonoaudiologia`**.

> **Rode cada arquivo só uma vez.** Se precisar recomeçar do zero, execute no Workbench
> `DROP DATABASE clinica_fonoaudiologia;` e repita os itens 4.2 a 4.4.
>
> As datas da agenda de demonstração são calculadas **a partir do dia em que você roda o item 4.4**.

---

## Parte 5 — Configurar a conexão do sistema com o banco

O sistema lê a senha do banco de um arquivo chamado `.env`, que você mesmo cria.

- [ ] **5.1** No VS Code, na lateral esquerda, abra a pasta `backend`.
- [ ] **5.2** Clique com o botão direito em **`.env.example`** → **Copy**; depois clique com o botão direito na pasta `backend` → **Paste**.
- [ ] **5.3** Renomeie a cópia (botão direito → **Rename**) para exatamente **`.env`** (com o ponto, sem mais nada).
- [ ] **5.4** Abra o `.env` e altere **só estas duas linhas**:

```ini
DB_USER=root
DB_PASSWORD=a_senha_que_voce_anotou_no_item_1.3
```

- [ ] **5.5** Salve (`Ctrl + S`). O resto do arquivo fica como está.

> O `.env` guarda senha: **nunca** envie esse arquivo para ninguém nem para o GitHub.

---

## Parte 6 — Instalar as dependências do projeto (só uma vez)

- [ ] **6.1** No terminal do VS Code (aberto no item 3.5), digite:

```bash
npm install
```

- [ ] **6.2** Espere terminar (pode levar alguns minutos). Vai aparecer uma pasta nova `node_modules`: é normal.

---

## Parte 7 — Ligar o backend (a API)

- [ ] **7.1** No terminal, digite:

```bash
npm run dev:back
```

- [ ] **7.2** Deve aparecer uma mensagem dizendo que a API está rodando na porta **3001**. **Deixe este terminal aberto** (se fechar, o sistema para).
- [ ] **7.3** Teste no navegador: <http://localhost:3001/api/health>
  - Aparece `"status": "ok"` e `"banco": "ok"` → tudo certo.
  - Aparece `"banco": "indisponivel"` → a senha do `.env` está errada ou o MySQL está desligado (veja **Problemas comuns**).

---

## Parte 8 — Ligar o frontend (as telas)

O backend continua rodando no primeiro terminal. Abra **outro** terminal para o frontend.

- [ ] **8.1** No painel do terminal, clique no **`+`** (canto direito) para abrir um segundo terminal.
- [ ] **8.2** Nele, digite:

```bash
npm run dev:front
```

- [ ] **8.3** Deve aparecer `Local: http://localhost:5173/`. **Deixe este terminal aberto também.**

---

## Parte 9 — Abrir o sistema no navegador

- [ ] **9.1** Abra o navegador (Chrome ou Edge) em: <http://localhost:5173>
- [ ] **9.2** Entre com um dos usuários da tabela abaixo. **Senha de todos: `123456`**
- [ ] **9.3** Para trocar de usuário: clique no nome no canto superior direito → **Sair**.

### Usuários para teste

| Perfil | Nome | E-mail (login) | O que testar |
|---|---|---|---|
| **Professora coordenadora** | Aline Ferreira Costa | `aline@exemplo.edu` | Vê **tudo**: dashboard, relatórios, cadastros, aprovação de documentos e a tela de **Permissões** |
| **Professor** | Marcos Vieira Lima | `marcos@exemplo.edu` | Supervisiona atendimentos, monta a equipe, **aprova** evolução, PTD, PTG e anamneses |
| **Professora** | Beatriz Nogueira Prado | `beatriz@exemplo.edu` | Igual ao professor (outra pessoa, para testar aprovação cruzada) |
| **Secretária** | Joana Martins Silva | `joana@exemplo.edu` | Agenda, cadastro de pacientes e responsáveis, faltas; lê os documentos, mas não aprova |
| **Aluno** | Patrick Souza Almeida | `patrick@aluno.exemplo.edu` | Vê **só os pacientes dele**; escreve evolução, PTD e anamnese e envia para aprovação |
| **Aluno** | Vinícius Rocha Dias | `vinicius@aluno.exemplo.edu` | Idem, com outros pacientes |
| **Aluno** | Miguel Antunes Pereira | `miguel@aluno.exemplo.edu` | Idem |
| **Aluna** | Larissa Campos Freitas | `larissa@aluno.exemplo.edu` | Idem |
| **Aluno** | Gabriel Moura Santos | `gabriel@aluno.exemplo.edu` | Idem |
| **Aluna** | Isabela Duarte Ramos | `isabela@aluno.exemplo.edu` | Idem |

> **Sugestão de teste em dupla:** entre como **Patrick** num navegador e como **Marcos** em outro (ou numa janela anônima,
> `Ctrl + Shift + N`). Patrick escreve e **envia** uma evolução; Marcos vê a pendência no início e **aprova**.

---

## Parte 10 — No dia seguinte (já instalado)

Não precisa repetir a instalação. Só:

- [ ] **10.1** Confira se o MySQL está ligado (ele costuma iniciar sozinho com o Windows).
- [ ] **10.2** Abra a pasta do projeto no VS Code.
- [ ] **10.3** Terminal 1: `npm run dev:back`
- [ ] **10.4** Terminal 2 (botão `+`): `npm run dev:front`
- [ ] **10.5** Navegador: <http://localhost:5173>

**Para desligar:** clique em cada terminal e aperte `Ctrl + C` (ou feche o VS Code).

---

## Problemas comuns

| O que aparece | O que fazer |
|---|---|
| `'node' não é reconhecido…` ou `'npm' não é reconhecido…` | O Node não foi instalado, ou o VS Code foi aberto antes da instalação. **Feche e abra o VS Code** de novo; se continuar, reinstale o Node. |
| `npm : … npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada` | Bloqueio do PowerShell no Windows. No terminal, rode `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, responda `S` e tente de novo. Outra opção: na setinha ao lado do `+` do terminal, escolha **Command Prompt**. |
| `npm install` falha ou fica parado | Confira a internet e se você está na pasta certa (a que tem o `package.json`). Rode de novo. |
| `/api/health` mostra `"banco": "indisponivel"` ou `Access denied for user 'root'` | Senha errada no `backend/.env` (item 5.4) ou MySQL desligado. Corrija, salve e reinicie o backend (`Ctrl + C` e `npm run dev:back`). |
| `Unknown database 'clinica_fonoaudiologia'` | A Parte 4 não foi feita ou deu erro. Refaça os itens 4.2 a 4.4. |
| No Workbench: `Can't create database 'clinica_fonoaudiologia'; database exists` | O banco já existe. Se quiser recomeçar, rode `DROP DATABASE clinica_fonoaudiologia;` e refaça a Parte 4. |
| Erro no Workbench sobre versão / `DROP CHECK` | MySQL antigo demais. Instale o 8.0.19 ou mais novo. |
| `EADDRINUSE` / `port 3001 is already in use` | O backend já está rodando em outro terminal. Use aquele ou feche-o com `Ctrl + C`. |
| A tela abre, mas o login diz "e-mail ou senha inválidos" | O item 4.4 (dados de apresentação) não foi executado, ou a senha foi digitada errada (`123456`). |
| A tela abre em branco ou dá erro ao entrar | Confira se o **backend** (Parte 7) está rodando: os dois terminais precisam estar abertos. |
| A agenda aparece vazia | Os atendimentos de demonstração são distribuídos em torno da data em que o item 4.4 rodou. Navegue pelos meses ou recrie o banco. |

---

## Depois que estiver rodando

Leia o [Guia do Projeto](GUIA_DO_PROJETO.md): ele explica para que serve cada pasta e cada arquivo e indica a ordem de leitura.
