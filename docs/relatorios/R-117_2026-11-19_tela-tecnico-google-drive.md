# R-117 — Tela Técnico: credenciais do Google Drive e envio real dentro do sistema

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.14 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.14)` (ver git log) |
| Status | Concluído no código — **aguarda a migração 009** e a `CONFIG_CHAVE` no `.env` |

## Pedido
O link da pasta do Drive foi colado, mas o sistema continua em "Modo de teste". O dono quer configurar tudo **dentro do sistema**, sem editar o servidor. Só um usuário técnico (ele) deve ter esse acesso.

Decisões do dono (19/11), registradas na ADR-32:
- credenciais **no banco, cifradas**;
- **novo perfil TECNICO no banco**.

## O que foi feito
**Migração 009 (proposta, `PENDING/`):**
- `CONFIGURACOES.valor` vira `TEXT`, porque a chave privada não cabe em 1.000 caracteres;
- tabela **`PESSOAS_PERFIS`**: perfis extras por pessoa. Só por SQL; não há tela para conceder;
- perfil **TECNICO** e permissão **`SISTEMA_TECNICO`**;
- `VW_PERMISSOES_PESSOA` passa a somar os perfis extras;
- dá o perfil TECNICO ao dono pelo **e-mail de login**: trocar `SEU_EMAIL_DE_LOGIN@univale.br` antes de rodar.

**Criptografia** (`shared/cifra.js`):
- AES-256-GCM com chave derivada de **`CONFIG_CHAVE`**, que fica só no `.env`. Gravado como `v1:…`;
- chave errada → mensagem clara (`CONFIG_CHAVE_INVALIDA`); sem chave → não deixa salvar segredo (`CONFIG_CHAVE_AUSENTE`).

**Configuração efetiva do Drive** (`integrations/google-drive/configuracao.js`):
- vale o que o técnico salvou no sistema; o que não foi salvo vem do `.env` (compatível com antes);
- cache de 30 s, invalidado ao salvar. O token do Google é renovado quando a credencial muda;
- a trava de envio (`drive_escrita_habilitada`) e as credenciais são lidas daqui. `cliente.escritaHabilitada()` ficou assíncrona.

**Configurações técnicas** (catálogo, grupo "Google Drive (técnico)", `tecnico: true`):
- `drive_escrita_habilitada` (sim/não), `google_auth_modo`, `google_sa_email`;
- **segredos** (`secreta: true`, cifrados): `google_sa_chave_privada` (aceita o **JSON inteiro** ou só o `private_key`), `google_oauth_client_secret`, `google_oauth_refresh_token`;
- `google_oauth_client_id`.

Proteções:
- segredo **nunca volta** para a tela, só "configurado ✓";
- na **auditoria**, o valor do segredo aparece mascarado;
- `GET/PUT /configuracoes` exigem login, e o serviço confere chave a chave: as comuns pedem `CONFIGURACAO_GERENCIAR`, as técnicas pedem `SISTEMA_TECNICO`.

**Testar conexão:** `POST /configuracoes/drive/testar` (só técnico).
- Pega o token e **lê** a pasta raiz, sem gravar nada (vale também no modo de teste).
- Mostra nome da pasta, forma de acesso e trava.
- Avisa quando:
  - é conta de serviço com pasta no "Meu Drive" (sem cota);
  - a conta só tem acesso de leitura;
  - o link não é de pasta.

**Tela Permissões:** `SISTEMA_TECNICO` e o perfil TECNICO são **reservados**. Ninguém concede nem retira pela tela.

**Sessão:** quem tem `SISTEMA_TECNICO` ganha o perfil `TECNICO` em `perfis`.

**Frontend:**
- menu Administração → **Técnico** (`/sistema/tecnico`): Testar conexão, credenciais e envio real, e um roteiro de como conseguir as credenciais (conta de serviço ou OAuth);
- Configurações não mostra as chaves técnicas;
- o aviso "Modo de teste" das mídias diz que quem liga é o responsável técnico.

**`.env.example`:** nova `CONFIG_CHAVE` (só essa linha foi para o commit).

## Ação necessária do dono
1. [ ] No `backend/.env`, criar **`CONFIG_CHAVE=`** com uma frase longa e secreta. Guardar num lugar seguro: se mudar, as credenciais salvas precisam ser coladas de novo.
2. [ ] Reiniciar o backend (só reiniciar, sem build).
3. [ ] Editar a **migração 009**: trocar `SEU_EMAIL_DE_LOGIN@univale.br` pelo seu e-mail de login. Executar e me avisar.
4. [ ] Sair e entrar de novo. Deve aparecer **Administração → Técnico**.
5. [ ] Na tela Técnico:
   - escolher a forma de acesso e colar as credenciais;
   - **Testar conexão**;
   - se der certo, ligar o **Envio real**.
6. [ ] Primeiro envio com uma foto qualquer (nunca de paciente real).

## Mudança de regra
- **HARNESS regra 6 e RNF04:** a trava e as credenciais podem ser definidas pelo técnico na tela, com segredos cifrados (ADR-32). O `.env` continua valendo para o que não foi salvo. **O agente continua sem ligar a trava**; só o técnico.

## Verificação realizada
- `node`:
  - cifrar → decifrar OK;
  - chave trocada → `CONFIG_CHAVE_INVALIDA`;
  - sem chave → `CONFIG_CHAVE_AUSENTE`;
  - chave privada aceita o JSON e a forma com `\n`.
- `npm run conferir -w backend`: SQL, 77 constraints/33 tabelas, **22 permissões** iguais nos três lugares.
- `npm run build -w frontend` sem erros.
- Não testado contra o Google de verdade, porque não há credencial aqui.
