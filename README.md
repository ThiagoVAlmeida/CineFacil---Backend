# ⚙️ CineFacil Backend

API intermediária do **CineFacil**: consulta o The Movie Database (TMDB) com a chave protegida no servidor e entrega ao frontend uma lista de filmes já tratada.

🌐 **Frontend (aplicação online):** [thiagovalmeida.github.io/CineFacil](https://thiagovalmeida.github.io/CineFacil/)
📁 **Repositório do frontend:** [github.com/ThiagoVAlmeida/CineFacil](https://github.com/ThiagoVAlmeida/CineFacil)
⚙️ **Repositório do backend:** [github.com/ThiagoVAlmeida/CineFacil---Backend](https://github.com/ThiagoVAlmeida/CineFacil---Backend)
🔗 **URL base da API:** `https://cinefacil-backend.vercel.app/api`

---

## Sobre o projeto

Este repositório é o backend do [CineFacil](https://github.com/ThiagoVAlmeida/CineFacil), um catálogo de filmes. Ele existe para que o frontend **não precise acessar o TMDB diretamente**: o backend usa a chave da API, consulta o TMDB, converte os dados para um formato próprio e responde ao frontend em JSON.

O backend é composto por funções serverless hospedadas na **Vercel**, escritas em JavaScript (Node.js, ES Modules), sem dependências externas.

## Arquitetura

```text
Frontend (GitHub Pages)  ──GET /api/movies──▶  Backend (Vercel)  ──/movie/popular──▶  TMDB API v3
                         ──GET /api/recent──▶  TMDB_API_KEY (env) ──/movie/now_playing▶
                         ◀──── JSON { results } ────             ◀──── JSON da TMDB ────
```

1. O frontend chama `GET /api/movies` e `GET /api/recent`.
2. A função lê a chave `TMDB_API_KEY` das variáveis de ambiente.
3. O backend consulta o TMDB (`language=pt-BR`, `page=1`).
4. Cada filme é convertido para o formato do CineFacil e devolvido em `{ "results": [ ... ] }`.

## Endpoints

Ambos aceitam apenas o método `GET`.

| Endpoint | Consulta no TMDB | Uso no frontend |
| --- | --- | --- |
| `GET /api/movies` | `/movie/popular` | Filme em destaque, seção de populares e seção de mais bem avaliados |
| `GET /api/recent` | `/movie/now_playing` | Seção de lançamentos recentes |

### Formato da resposta

```json
{
  "results": [
    {
      "id": 123,
      "title": "Título do filme",
      "year": 2024,
      "rating": "8.1",
      "genre": "Ação, Aventura",
      "category": "action",
      "poster": "https://image.tmdb.org/t/p/w500/...",
      "backdrop": "https://image.tmdb.org/t/p/original/...",
      "description": "Sinopse do filme.",
      "popularity": 512.3
    }
  ]
}
```

| Campo | Descrição |
| --- | --- |
| `id` | Identificador do filme no TMDB |
| `title` | Título (ou "Título não disponível") |
| `year` | Ano de lançamento (`null` se não informado) |
| `rating` | Nota média com uma casa decimal, em texto |
| `genre` | Nomes dos gêneros reconhecidos, separados por vírgula (ou "Gênero não informado") |
| `category` | Primeira categoria reconhecida, usada nos filtros do frontend (ou `other`) |
| `poster` | URL do pôster (tamanho `w500`) ou `null` |
| `backdrop` | URL da imagem de fundo (tamanho `original`) ou `null` |
| `description` | Sinopse (ou "Sinopse não disponível.") |
| `popularity` | Popularidade segundo o TMDB |

O backend reconhece cinco gêneros do TMDB e os converte para categorias internas: Ação (`action`), Aventura (`adventure`), Ficção Científica (`scifi`), Drama (`drama`) e Comédia (`comedy`). Os demais gêneros são ignorados.

### Códigos de resposta

| Código | Situação |
| --- | --- |
| `200` | Lista de filmes retornada com sucesso |
| `204` | Resposta à requisição de verificação do CORS (`OPTIONS`) |
| `405` | Método diferente de `GET` (`{ "error": "Método não permitido." }`) |
| `502` | Falha ao consultar o TMDB: chave ausente ou inválida, erro de conexão ou resposta inválida |

## Segurança da chave da API

A chave do TMDB é lida da variável de ambiente `TMDB_API_KEY` e **nunca é enviada ao navegador nem versionada**. Se a variável não estiver configurada, a função falha e responde com `502`, sem tentar acessar o TMDB.

### CORS

Os endpoints só enviam `Access-Control-Allow-Origin` para origens autorizadas:

| Origem | Uso |
| --- | --- |
| `https://thiagovalmeida.github.io` | Frontend publicado no GitHub Pages |
| `http://localhost:3000` | Desenvolvimento local |
| `http://127.0.0.1:3000` | Desenvolvimento local |

Também são enviados `Vary: Origin`, `Access-Control-Allow-Methods: GET, OPTIONS` e `Access-Control-Allow-Headers: Content-Type`. Para liberar um novo endereço, adicione-o à lista `allowedOrigins` dos arquivos `api/movies.js` e `api/recent.js`.

## Tecnologias utilizadas

- **Node.js (ES Modules)**: código em JavaScript com `import`/`export`, `async/await` e `fetch` nativo.
- **Vercel**: hospedagem das funções serverless da pasta `api/` e das variáveis de ambiente.
- **API TMDB (v3)**: fonte dos dados dos filmes.

## Estrutura do projeto

```text
CineFacil---Backend/
├── package.json
├── vercel.json
├── api/
│   ├── movies.js   # GET /api/movies: filmes populares (CORS, métodos e erros)
│   └── recent.js   # GET /api/recent: lançamentos em cartaz (CORS, métodos e erros)
└── lib/
    └── tmdb.js     # Consulta ao TMDB com TMDB_API_KEY e normalização dos filmes
```

## Configuração da chave da API

1. Crie uma conta gratuita em [themoviedb.org](https://www.themoviedb.org/signup).
2. No seu perfil, acesse **Configurações → API** e solicite uma chave. Use a **chave da API (v3 auth)**.
3. Informe a chave na variável `TMDB_API_KEY`:
   - **Na Vercel (produção):** no projeto, acesse *Settings → Environment Variables*, crie `TMDB_API_KEY` com o valor da sua chave e faça um novo deploy.
   - **Localmente:** crie um arquivo `.env.local` na raiz do projeto com `TMDB_API_KEY=SUA_CHAVE_AQUI` (ou use `vercel env pull`). Não envie esse arquivo ao GitHub.

## Como executar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) e [Git](https://git-scm.com/).
- [Vercel CLI](https://vercel.com/docs/cli) (`npm i -g vercel`).
- Uma chave da API do TMDB, configurada conforme a seção anterior.

### Passo a passo

1. Clone o repositório:

   ```bash
   git clone https://github.com/ThiagoVAlmeida/CineFacil---Backend.git
   cd CineFacil---Backend
   ```

2. Configure o `TMDB_API_KEY` no `.env.local`.

3. Inicie o backend em uma porta diferente da do frontend (que deve usar a 3000, por causa do CORS):

   ```bash
   vercel dev --listen 3001
   ```

4. Teste os endpoints:

   ```bash
   curl http://localhost:3001/api/movies
   curl http://localhost:3001/api/recent
   ```

5. Para usar o backend local com o frontend, altere temporariamente `BASE_URL` em `assets/js/api.js` do frontend para `http://localhost:3001/api` e sirva o frontend em `http://localhost:3000`.

## Publicação (deploy)

O projeto é publicado na Vercel a partir deste repositório. Basta importar o repositório na Vercel, configurar a variável `TMDB_API_KEY` em *Settings → Environment Variables* e fazer o deploy. Cada arquivo da pasta `api/` vira um endpoint (`/api/movies` e `/api/recent`).

## Créditos

Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.

*This product uses the TMDB API but is not endorsed or certified by TMDB.*

## Autor

Desenvolvido por **Thiago Vitoria Almeida**.

- GitHub: [@ThiagoVAlmeida](https://github.com/ThiagoVAlmeida)
