# Portal administrativo | Chá do Benício
Status em 15/12/2026: estrutura e código criados em ambiente de desenvolvimento. NÃO HOMOLOGADO para produção.

## Contas previstas
- Titular: Elver, registro reservado, inativo até associação ao usuário de e-mail confirmado.
- Coadministradora: Ana, registro reservado, inativo até associação ao usuário de e-mail confirmado.
- Cadastro público está desabilitado no Neon Auth.
- Senhas nunca são criadas pelo GitHub nem enviadas por chat. Após provisionar cada usuário sem senha no Neon Auth, ela usa a recuperação de acesso para definir sua própria senha.
- A ativação depende dos e-mails autorizados fornecidos/confirmados pelo titular.

## Banco e autenticação
- Neon: projeto cha-do-benicio / banco cha_do_benicio / branch main.
- Managed Better Auth foi habilitado em neon_auth; e-mail/senha habilitados, verificação obrigatória e cadastro público desabilitado.
- Tabela portal_administradores mantém as autorizações restritas a duas pessoas. Chaves auth_user_id devem ser associadas ao id real de Neon Auth; a criação do usuário não ativa privilégios automaticamente.
- Backends /api/portal-me e /api/portal-checkin verificam assinatura EdDSA do JWT contra JWKS do Neon e confirmam auth_user_id ativo na allowlist.
- Convite da convidada não exige login. Apenas administradores autenticados acessam os indicadores e credenciamento.
- Sessões e senhas são de responsabilidade do Neon Auth. QR de ingresso permanece validado no Postgres, com check-in de uso único.

## Configuração para Preview na Vercel
Além de DATABASE_URL já cadastrada, adicionar:

VITE_NEON_AUTH_URL = URL pública de autenticação do Neon, encontrada na aba Neon Auth:
https://ep-lively-poetry-b6xuipxy.neonauth.c-2.sa-east-1.aws.neon.tech/cha_do_benicio/auth

NEON_AUTH_JWKS_URL = URL pública de chaves de verificação JWT:
https://ep-lively-poetry-b6xuipxy.neonauth.c-2.sa-east-1.aws.neon.tech/cha_do_benicio/auth/.well-known/jwks.json

O primeiro valor é intencionalmente público e utilizado pelo navegador; o segundo deve permanecer no servidor (sem prefixo VITE_).
Não é necessário cadastrar ADMIN_PASSWORD e SESSION_SECRET para o NOVO portal. Essas variáveis pertenciam ao protótipo anterior.

## Fluxo de provisionamento dos administradores
1. Confirmar os dois e-mails de acesso com Elver e Ana.
2. Criar os usuários no Neon Auth, sem senha, e receber seus IDs.
3. Associar os IDs e e-mails autorizados às linhas de portal_administradores correspondentes. Alterar ativo=true SOMENTE após verificar identidade e convite.
4. Abrir a página do Preview com #gestao e solicitar 'Criar ou recuperar senha pelo e-mail'. O Neon Auth envia mensagem de definição de senha. A entrega depende do provedor SMTP configurado no Neon.
5. Testar primeiro login, sessão, logout, segunda conta, acesso negado a usuário não autorizado e recuperação de senha.
6. Só então promover uma versão homologada.

## Observações importantes
- O provedor SMTP compartilhado do Neon serve para desenvolvimento, mas produção deve usar SMTP próprio e domínio de envio confiável.
- Para links de verificação pode ser exigido SMTP personalizado. Validar entrega do link antes de liberar acesso.
- A branch feature/voucher-checkin requer atualização do package-lock.json, instalação e build com npm e teste real na Vercel.
- Nunca colocar DATABASE_URL, senhas, tokens de convite ou JWT de sessão no repositório.
- O portal de gestão e suas APIs ainda são código não homologado; as contas ainda não receberam convites reais.
