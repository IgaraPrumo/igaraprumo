# igaraPrumo — Gestão Inteligente de Obras

Plataforma independente para gestão de empresas, obras, equipes e finanças. A IGARACON CONSTRUTORA LTDA é a primeira empresa cliente, não a proprietária da plataforma.

## Aplicação
- React + TypeScript + Vite
- Interface inicial em português e inglês
- Preparação para integração com o projeto Supabase próprio do igaraPrumo
- Segredos mantidos fora do código-fonte

## Executar
1. Instale Node.js LTS.
2. Execute `npm install`.
3. Copie `.env.example` para `.env.local`.
4. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com as credenciais públicas do projeto igaraPrumo.
5. Execute `npm run dev`.

Sem configuração Supabase, a interface funciona apenas em modo demonstrativo.

## Segurança
Nunca exponha `service_role` ou secret keys no navegador. Antes de usar dados reais, valide autenticação, políticas RLS e autorização por empresa.

**Estado:** estrutura inicial de desenvolvimento; ainda não pronta para produção.
