# gerador-corridas-99
Gerador de link para simular corridas de aplicativos de transporte  no navegador 

## Executar localmente

Instale o [Node.js](https://nodejs.org/) (que inclui o npm) e rode na raiz do projeto:

```bash
npm install
npm run dev
```

Abra no navegador o endereço local exibido pelo Vite. Para gerar a versão de produção, use `npm run build`.

## Supabase

Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os valores do projeto Supabase. O `.env.local` é ignorado pelo Git.

Variáveis com prefixo `VITE_` são incorporadas ao código entregue ao navegador. Use somente a chave pública `anon`/publishable; nunca coloque uma chave `service_role` ou outro segredo em uma variável `VITE_`. Configure as políticas RLS no Supabase para proteger os dados.

Execute `supabase/setup-rides.sql` no SQL Editor do Supabase antes de criar corridas. O script cria `rides` com campos separados para origem (`pickup`), destino (`dropoff`), rota, motorista e veículo, e concede `SELECT` e `INSERT` ao papel `anon` para o MVP. Essas permissões e políticas são permissivas; endureça a RLS antes de armazenar dados sensíveis.

O criador salva origem e destino nos campos `pickup` e `dropoff`; o visualizador consulta a corrida pelo ID.

## GitHub Pages

O deploy é feito pelo workflow `.github/workflows/deploy.yml` em cada `push` para `main` (ou manualmente pelo Actions). Antes do primeiro deploy:

1. Em **Settings > Secrets and variables > Actions**, crie `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Use a URL base do projeto e a chave pública `anon`/publishable; nunca use `service_role`.
2. Em **Settings > Pages**, selecione **Source: GitHub Actions**.

O workflow injeta essas variáveis somente no build, instala dependências com `npm ci` e publica `dist/`. O Vite está configurado com o subcaminho `/gerador-corridas-99/`, correspondente ao nome deste repositório. Se o nome do repositório mudar, atualize `base` em `vite.config.js`. O `.env.local` é ignorado pelo Git.
