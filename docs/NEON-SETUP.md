# Integração Neon + Vercel | Chá do Benício

O banco de dados foi criado no projeto Neon `cha-do-benicio`, base `cha_do_benicio`, região São Paulo. **Não coloque a URL de conexão em código público.**

1. No Vercel, importe o repositório `elverscalco/cha-do-benicio` como projeto `cha-do-benicio`, framework Vite, diretório de saída `dist`. Selecione primeiro a branch `feature/voucher-checkin` como preview, sem substituir o site oficial.
2. No Neon Console, em **Connect**, copie a string de conexão **pooled** da branch `main` e base `cha_do_benicio`.
3. No projeto Vercel, Settings > Environment Variables, adicione `DATABASE_URL` como **Sensitive** apenas no servidor (Preview/Production conforme a etapa), colando-a diretamente na interface Vercel.
4. Gere um segredo independente e adicione `CHECKIN_SECRET` como variável Sensitive, também apenas no servidor.
5. Faça o deploy e teste `POST /api/rsvp` num ambiente preview. Um aceite deve criar confirmação e token; uma recusa não deve gerar voucher.
6. O endpoint `POST /api/checkin` exige `Authorization: Bearer CHECKIN_SECRET` e aceita `{ "token": "..." }`. Não coloque o segredo em frontend, link, localStorage ou QR.
7. Antes de lançar, implemente uma sessão administrativa autenticada no servidor e rate limiting no endpoint público. O CHECKIN_SECRET é um mecanismo temporário servidor-a-servidor, **não** credencial para digitar em navegador público.
8. Confirme a migração dos registros antigos antes de desativar o Supabase.

**Segurança:** os QR Codes devem conter somente o token de 64 caracteres; o banco armazena apenas seu SHA-256. Check-in duplicado é impedido por restrição UNIQUE e INSERT atômico. Para o público feminino, distribua um token por convidada; respostas com acompanhantes precisam de emissão individual pela organização.
