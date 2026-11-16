# Segurança — itens para a pré-deploy

> Adiados por decisão do dono: não bloqueiam o desenvolvimento, mas **precisam** ser resolvidos antes do deploy.
> Índice geral: [SPEC.md](SPEC.md). Etapas: [roadmap.md](roadmap.md).

Checklist base (ajustar ao projeto):
- `.env`, chaves e certificados fora do git. **O que já foi versionado continua no histórico**: trocar essas senhas/tokens antes do deploy.
- Guias de acesso a servidor/VPS só em `docs/infra/` (fora do git).
- Webhooks recebidos com validação de assinatura (HMAC) e endereço público com HTTPS.
- Rate limit no login; senhas com bcrypt; tokens com expiração e refresh.
- Permissões conferidas no servidor a cada requisição (não só escondidas na tela).
- Banco sem porta pública; usuário do app sem privilégio de root; senha diferente da do servidor.
- Chaves de API coladas em conversas com IA: gerar novas antes da produção.
- Migrações pendentes executadas em ordem no banco de produção ([database/README.md](../database/README.md)).

Encontrados neste projeto:
- {{item — onde — o que fazer}}
