
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

const genres = {
    28: 'action',
    12: 'adventure',
    878: 'scifi',
    18: 'drama',
    35: 'comedy'
};

export const fetchMovies = async (endpoint) => {
    const API_KEY = process.env.TMDB_API_KEY;

    if (!API_KEY) {
        throw new Error('A chave da API não está configurada no servidor.');
    }

    const url = new URL(`${BASE_URL}${endpoint}`);

    url.searchParams.set('api_key', API_KEY);
    url.searchParams.set('language', 'pt-BR');
    url.searchParams.set('page', '1');

    let response;

    try {
        response = await fetch(url);
    } catch {
        throw new Error('Não foi possível conectar à TMDB.');
    }

    if (!response.ok) {
        throw new Error(`Erro ao consultar a TMDB (HTTP ${response.status}).`);
    }

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error('A TMDB retornou uma resposta inválida.');
    }

    if (!Array.isArray(data.results)) {
        throw new Error('A resposta não contém uma lista válida de filmes.');
    }

    return data.results.map(movie => {
        const genreNames = (movie.genre_ids || [])
            .map(id => genres[id])
            .filter(Boolean);

        return {
            id: movie.id,
            title: movie.title || 'Título não disponível',
            year: movie.release_date
                ? Number(movie.release_date.slice(0, 4))
                : null,
            rating: Number(movie.vote_average).toFixed(1),
            genre: genreNames.join(', ') || 'Gênero não informado',
            category: genreNames[0] || 'other',
            poster: movie.poster_path
                ? `${IMAGE_BASE_URL}${movie.poster_path}`
                : null,
            backdrop: movie.backdrop_path
                ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
                : null,
            description: movie.overview || 'Sinopse não disponível.',
            popularity: Number(movie.popularity) || 0
        };
    });
};
