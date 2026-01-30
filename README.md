# MedNotes Admin

Painel administrativo (backoffice) da MedNotes.

## Desenvolvimento

```bash
pnpm install
pnpm dev
```

Acesse [http://localhost:3000](http://localhost:3000). A rota `/` redireciona para `/dashboard` (autenticado) ou `/login`.

## Build

```bash
pnpm build
pnpm start
```

## Rotas

- `/login` — Login
- `/dashboard` — Dashboard
- `/usuarios`, `/algoritmos`, `/simulacoes`, `/marketplace`, `/planos`, `/financeiro`, `/notificacoes`, `/suporte`, `/conteudo`, `/marketing`, `/auditoria`, `/configuracoes`

## Estrutura

- Layout e autenticação em `components/admin/` (admin-shell, sidebar, topbar)
- Componentes UI em `components/ui/`
- Contexto de auth em `lib/auth-context.tsx`
