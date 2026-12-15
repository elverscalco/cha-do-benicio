# Chá do Benício 2.0 | Neon + Voucher + Check-in

## Estado atual
- Banco Neon: `cha-do-benicio`, database `cha_do_benicio`, região `aws-sa-east-1`.
- Código preparado na branch `feature/voucher-checkin`. Não promover para produção até homologar.
- Formulário público: `POST /api/rsvp`.
- Área administrativa: abra a URL do Preview com `#credenciamento` no final.
- Senha de acesso administrativa permanece **apenas no servidor**. Após autenticação, é criado cookie HttpOnly, Secure, SameSite=Strict e duração máxima de 8h.
- Voucher codifica token individual aleatório de 256 bits em QR Code; o Postgres guarda apenas SHA-256.
- Check-in é gravado com chave `UNIQUE(voucher_id)`, de modo atômico; segunda entrada é identificada como já utilizada.
- Tabela `rate_limits` limita RSVP a 6 tentativas/hora por IP e agente e login a 8 tentativas/15min. Isso reduz abuso básico, mas não substitui WAF/CAPTCHA.
- Todo novo RSVP representa 1 convidada, sem acompanhantes no mesmo QR.
- A opção de salvar imprime o voucher ou exporta em PDF pelo navegador. Também é possível baixar o QR Code em PNG.
- A câmera utiliza `BarcodeDetector` quando suportado pelo navegador. Há fallback manual.

## Configuração na Vercel
Na Vercel do projeto `cha-do-benicio_migrado` > Settings > Environment Variables:
1. `DATABASE_URL`: URL **pooled** do Neon. Valor **Sensitive**, em Preview e Production conforme o ambiente. Não usar prefixo `VITE_`.
2. `ADMIN_PASSWORD`: senha forte exclusiva da equipe de credenciamento, com pelo menos 16 caracteres. Valor **Sensitive**, inicialmente apenas em Preview.
3. `SESSION_SECRET`: segredo aleatório independente de pelo menos 32 caracteres, preferencialmente 64+ caracteres aleatórios. Valor **Sensitive**, inicialmente apenas em Preview.
4. Após alterações de variáveis, **criar um novo Preview Deployment** para aplicá-las.

**Não fornecer segredos em chats, prints, código-fonte, commits, query strings ou QR Codes.** Acesse a página administrativa no próprio Preview com `#credenciamento`.

## Homologação
1. Rode `npm install` para atualizar `package-lock.json` com as novas dependências; commit o lockfile antes de usar `npm ci` em CI.
2. Rode `npm run build` e `npm run lint`.
3. Abra o Preview, confirme uma convidada fictícia e verifique diretamente no Neon se existem um registro em `convidadas`, um em `confirmacoes` e um em `vouchers`.
4. Baixe o QR Code e confira se é detectado pelo leitor.
5. Entre na tela `#credenciamento` com `ADMIN_PASSWORD`. Teste leitura do QR: primeira vez `validado`, segunda vez `utilizado`.
6. Confirme que uma recusa não gera voucher e que o credenciamento sem sessão autenticada retorna HTTP 401.
7. Teste em celular real e avalie suporte ao BarcodeDetector. Quando indisponível, utilize entrada manual.
8. Verifique e revogue vouchers de testes antes de disponibilizar os convites.
9. Adicione proteção anti-bot mais robusta (por exemplo, Turnstile validado no servidor) antes de enviar convites em escala, e defina política de retenção de dados.
10. Verifique que cada convidada real receba um único link ou voucher, sem compartilhamento.

**Limitações atuais:** O QR Code e a sessão administrativa foram implementados no código, mas não homologados em um deployment novo. Ainda não há painel gerencial completo nem convite individual com autenticidade de identidade/telefone. Sem convite pré-cadastrado, uma pessoa pode registrar outro nome e criar confirmação adicional.
