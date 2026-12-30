# Corrida-Compartilhada-99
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

O criador consulta os endereços na API pública Nominatim do OpenStreetMap e calcula uma rota de carro pela API pública OSRM antes de salvar a corrida. O visualizador consulta a corrida pelo ID e usa a geometria real, as coordenadas e a duração estimada armazenadas no Supabase para mostrar a mesma rota e simular o avanço do veículo. Os endereços são enviados a esses serviços externos. As APIs públicas não têm garantia de disponibilidade e são indicadas para uso pessoal/baixo volume; para uso maior, configure serviços próprios ou um provedor com SLA. `polyline` aceita uma string Google Encoded Polyline, pontos `{lat, lng}` ou `[lat, lng]`, e GeoJSON `LineString` (coordenadas `[lng, lat]`).

O Leaflet exibe as rotas sobre tiles do Esri Light Gray Base, com áreas sem ruas em cinza, ruas claras e rota preta, exigindo conexão com a internet. O tempo é uma estimativa do serviço de rotas, não uma previsão de tráfego em tempo real.

O visualizador é uma demonstração, não representa uma corrida real nem é uma tela oficial da 99. Nomes masculinos de motoristas, avaliação, quantidade de corridas, veículo e placa são dados fictícios gerados para cada corrida e não representam informações reais. Os avatares ilustrativos também variam de forma estável por corrida. Os modelos variam entre Chevrolet Onix, Hyundai HB20, Renault Kwid, Fiat Mobi, Fiat Argo, Volkswagen Polo, Volkswagen Gol, Chevrolet Prisma, Hyundai HB20S, Chevrolet Onix Plus, Fiat Cronos, BYD Dolphin Mini e BYD Dolphin. As cores fictícias preferidas são branco, cinza e preto, que aparecem em dois terços das corridas; azul, vermelho, verde, amarelo, prata e laranja continuam disponíveis com menor frequência. No criador, o modelo e a cor são opcionais: mantendo “Aleatória”, cada um é escolhido automaticamente; as escolhas feitas ficam salvas na corrida.

## GitHub Pages

O deploy é feito pelo workflow `.github/workflows/deploy.yml` em cada `push` para `main` (ou manualmente pelo Actions). Antes do primeiro deploy:

1. Em **Settings > Secrets and variables > Actions**, crie `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Use a URL base do projeto e a chave pública `anon`/publishable; nunca use `service_role`.
2. Em **Settings > Pages**, selecione **Source: GitHub Actions**.

O workflow injeta essas variáveis somente no build, instala dependências com `npm ci` e publica `dist/`. O Vite está configurado com o subcaminho `/Corrida-Compartilhada-99/`, correspondente ao nome deste repositório. Se o nome do repositório mudar, atualize `base` em `vite.config.js`. O `.env.local` é ignorado pelo Git.
