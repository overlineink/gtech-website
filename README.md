# G Tecnologia (Gtech) — website e Área de Cliente

Site público, Área de Cliente e painel de gestão para a Gtech (gtech.ao), construído a partir da proposta de design aprovada.

**Stack:** Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL + Drizzle ORM · pagamentos AppyPay · login por SMS (OTP).

## O que está incluído

| Área | Rota | O que faz |
|---|---|---|
| Início | `/` | Saudação por zona, verificador de cobertura (disponível / sob consulta / brevemente + "Avisem-me"), logótipo como indicador de rede, diagnóstico "Estou sem internet" em 3 perguntas, recomendador de plano, planos, zonas, contactos, FAQ |
| Estado da rede | `/estado` | Estado por serviço e por zona (`?zona=cacuaco`), histórico de 90 dias, disponibilidade, incidentes com cronologia, manutenções, subscrição de alertas por SMS |
| Cobertura | `/cobertura` | Mapa esquemático, pesquisa, detalhe por zona, "Avisem-me" |
| Suporte | `/suporte` | Abrir ticket (com validação) e acompanhar por nº + telemóvel, com troca de mensagens |
| Instalação | `/instalacao` | Assistente em 4 passos (aceita `?zona=`, `?plano=`, `?bairro=`), particulares e empresas, dias úteis reais |
| Área de Cliente | `/cliente` | Login por SMS, faturas, pagamento Multicaixa Express / referência (AppyPay), recibos, tickets e pedidos do cliente, estado da rede na zona |
| Painel | `/admin` | Publicar incidentes e manutenções (com SMS aos subscritores), gerir tickets, instalações, zonas e planos |
| Integração | `/api/integracao/*` | Sincronizar clientes e faturas a partir do sistema interno; consultar pagamentos confirmados |
| Webhook | `/api/webhooks/appypay` | Confirmação de pagamentos pelo AppyPay |

## Arranque rápido (local)

Requisitos: Node 20+ e PostgreSQL 14+.

```bash
npm install
cp .env.example .env          # preencher SESSION_SECRET e DATABASE_URL
createdb gtecnologia
npm run db:migrate            # cria as tabelas
SEED_DEMO=true npm run db:seed  # zonas, planos, serviços, admin e dados de demonstração
npm run dev                   # http://localhost:3000
```

- **Painel:** `/admin`, com `ADMIN_EMAIL` / `ADMIN_PASSWORD` do `.env`.
- **Cliente de demonstração:** telemóvel `923 000 000`. Com `SMS_PROVIDER=console` o código aparece no terminal.
- **Pagamentos:** com `APPYPAY_MODE=mock` nada é cobrado; o pagamento MCX fica confirmado à segunda verificação (~10 s).
- Em produção, correr o seed **sem** `SEED_DEMO=true` (ou `SEED_DEMO=false`) para não criar o cliente e os incidentes de demonstração.

## Onde estão os dados

| Ficheiro | Conteúdo | Depois de publicado |
|---|---|---|
| `data/site-content.ts` | Empresa, contactos, preço da instalação, campanha, categorias de ticket, FAQ | Editar no código |
| `data/seed-data.ts` | Zonas, planos, serviços do estado da rede, dados de demonstração | Gerido no painel `/admin` |

Tudo o que está entre `[ ]` é placeholder por confirmar (ver lista no fim).

## Integração com o sistema interno de gestão

A Gtech já emite recibos num sistema interno. O site não substitui esse sistema: recebe dele os clientes e as faturas e devolve-lhe os pagamentos feitos online.

Autenticação: `Authorization: Bearer <INTEGRATION_API_KEY>`.

**1. Enviar clientes e faturas** (idempotente; clientes por telemóvel, faturas por número):
```bash
curl -X POST https://gtech.ao/api/integracao/sync \
  -H "Authorization: Bearer $INTEGRATION_API_KEY" -H "Content-Type: application/json" \
  -d '{"customers":[{"phone":"924000000","name":"Ana Silva","zone":"cacuaco","plan":"plus"}],
       "invoices":[{"number":"FT 2026/123","customerPhone":"924000000","period":"2026-12","amountKz":25000,"dueDate":"2026-12-15","status":"open"}]}'
```
**2. Ler pagamentos confirmados** (para emitir o recibo no sistema interno):
```bash
curl "https://gtech.ao/api/integracao/pagamentos?desde=2026-12-01T00:00:00Z" -H "Authorization: Bearer $INTEGRATION_API_KEY"
```
Sugestão: correr o envio todas as noites (ou ao emitir cada fatura) e a leitura de pagamentos de 15 em 15 minutos.

## AppyPay

Toda a ligação está em `src/lib/appypay.ts`. **Antes de produção**, confirmar contra a especificação OpenAPI v2 do AppyPay:
- endpoint de token (`APPYPAY_TOKEN_URL`, OAuth2 client credentials) e, se aplicável, `APPYPAY_SCOPE` / `APPYPAY_RESOURCE`;
- caminho e campos de `POST /v2.0/charges` e `GET /v2.0/charges/{id}`, e os códigos de método (`APPYPAY_MCX_METHOD`, `APPYPAY_REF_METHOD`);
- cabeçalho e algoritmo da assinatura do webhook (assumido HMAC-SHA256 em `x-appypay-signature`).

Depois: `APPYPAY_MODE=live`, credenciais de sandbox, e registar o webhook `https://gtech.ao/api/webhooks/appypay`.

## SMS

`src/lib/sms.ts` envia um POST JSON `{ to, from, text }` para `SMS_HTTP_URL` com `Bearer SMS_HTTP_TOKEN`. Adaptar ao fornecedor que a Gtech já usa para enviar mensagens aos clientes. Usado em: código de acesso, confirmação de ticket e de instalação, respostas da equipa, alertas do estado da rede.

## Vercel

O script `vercel-build` aplica as migrações e o seed (idempotente) antes de cada build.
- **Base de dados:** ligar um PostgreSQL ao projeto (Vercel → Storage → Neon). A variável `DATABASE_URL` é criada automaticamente.
- **Variáveis obrigatórias:** `SESSION_SECRET`, `SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `INTEGRATION_API_KEY`.
- **Ambiente de demonstração** (sem AppyPay nem SMS reais): `APPYPAY_MODE=mock`, `ALLOW_PAYMENT_MOCK=true`, `SMS_PROVIDER=console`, `ALLOW_SMS_CONSOLE=true`, `SEED_DEMO=true`. Os códigos SMS aparecem nos *Runtime Logs* da Vercel.
- **Produção real:** retirar estas cinco variáveis e configurar AppyPay e SMS.

## Produção (gtech.ao)

1. Base de dados PostgreSQL gerida (ex.: Azure Database for PostgreSQL, Neon, Supabase) ou num servidor próprio.
2. Alojar a app Node (Vercel, Azure App Service, ou VPS com `npm run build && npm start` atrás de Nginx). Para clientes em Angola, preferir uma região na Europa ou um servidor em Angola.
3. Variáveis: `.env.example` documenta todas. Obrigatórias: `DATABASE_URL`, `SESSION_SECRET` (≥32 caracteres, `openssl rand -base64 48`), `SITE_URL=https://gtech.ao`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `INTEGRATION_API_KEY`, SMS e AppyPay.
4. `npm run db:migrate && npm run db:seed` no primeiro deploy.
5. Alterações ao esquema: editar `src/db/schema.ts`, `npm run db:generate`, fazer commit da migração em `drizzle/`.

## Segurança

- **Sessões:** cookies `httpOnly`, `SameSite=Lax`, `Secure` em produção, assinadas com `SESSION_SECRET`.
- **Painel:** protegido em três níveis: `src/proxy.ts`, o layout e cada página/ação (`requireAdminPage` / `requireAdmin`).
- **Código SMS:** 6 dígitos, válido 5 minutos, máximo de 5 tentativas com contagem atómica. Resposta igual exista ou não contrato com o número.
- **Limites persistentes** (tabela `rate_limits`, funciona com várias instâncias):
  - código SMS: por número e por IP;
  - tickets, pedidos de instalação, "Avisem-me" e alertas: por IP (e por número nos tickets);
  - consulta de tickets: por IP;
  - login do painel: por IP e por e-mail.
- **Tickets:** só são consultados com número + telemóvel do pedido. Recibos e pagamentos ficam presos à sessão do cliente.
- **Pagamentos:**
  - um único pagamento pendente por fatura (índice único na base de dados);
  - estados finais não mudam;
  - o montante confirmado pelo webhook tem de coincidir com o da fatura;
  - a sincronização nunca reabre uma fatura paga.
- **Arranque em produção:** recusa APPYPAY_MODE=mock, SMS na consola e segredos curtos.
- **Cabeçalhos:** HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- **Recomendado antes do lançamento:**
  - CAPTCHA (ex.: Cloudflare Turnstile) nos formulários públicos;
  - confirmação por SMS na subscrição de alertas;
  - 2FA no painel;
  - definir a política de conteúdo (CSP) depois de fixar os domínios do AppyPay.

## Testes feitos

Build de produção sem erros. Código revisto por um revisor independente (segurança e correção); as correções críticas e altas foram aplicadas. Testes de ponta a ponta num Chrome real contra uma base PostgreSQL:
- **Início:** cobertura, saudação, diagnóstico e recomendador.
- **Suporte:** validação, criar, procurar, mensagem e ticket inexistente.
- **Instalação:** pré-seleção de plano, validação, termos e pedido.
- **Área de Cliente:** login OTP, painel e pagamento MCX (mock).
- **Painel:** login, publicar incidente (visível em `/estado`) e responder a ticket.
- **Verificações diretas:**
  - a sincronização não reabre faturas pagas;
  - o webhook sem assinatura é recusado (401);
  - em produção, o arranque com configuração insegura é recusado;
  - os cabeçalhos de segurança estão presentes.
- **Telemóvel (390 px):** menu; nenhuma página com scroll horizontal; sem erros de JavaScript.

## Por confirmar com a Gtech

- Denominação social, NIF, licença INACOM, morada; se o WhatsApp usa o 924 423 712.
- Nomes dos planos "Plus" e "Pro" (sugestão) e se o 3.º plano é 28 Mb a 35 000 Kz; se os preços incluem IVA.
- Lista de zonas além de Cacuaco e prazo de instalação em Cacuaco.
- Se existe fidelização (`installation.commitmentMonths`); campanha (desligada).
- Mini-UPS e ponto Wi-Fi extra: se existem e preços.
- Fornecedor de SMS; credenciais AppyPay; textos legais (termos, privacidade, reclamações).

## SEO

- `SITE_URL` define o domínio usado em canónicos, sitemap, Open Graph e links das SMS (ex.: `https://www.gtech.ao`). Sem ele, usa o domínio de produção da Vercel.
- O site só é indexável no domínio definitivo: em `*.vercel.app`, pré-visualizações ou localhost, `robots.txt` bloqueia tudo e as páginas levam `noindex`. `SEO_INDEX=true|false` força o comportamento.
- Gerados automaticamente: `/robots.txt`, `/sitemap.xml` (inclui uma página por zona), `/manifest.webmanifest`, `/opengraph-image`, `/apple-icon`.
- Páginas por zona em `/cobertura/[zona]` (ex.: “Internet em Cacuaco”), com planos, FAQ e dados estruturados.
- Dados estruturados (JSON-LD): Organization/LocalBusiness, WebSite, Service com ofertas em AOA, FAQPage e BreadcrumbList. Respostas com marcadores `[ ]` ficam de fora até serem confirmadas.
- Páginas legais com texto provisório ficam com `noindex` até o texto oficial ser inserido.
- Verificação: defina `GOOGLE_SITE_VERIFICATION` (Search Console) e/ou `BING_SITE_VERIFICATION`.
