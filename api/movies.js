
import { fetchMovies } from '../lib/tmdb.js';

export default async function handler(req, res) {
    const allowedOrigins = [
        process.env.FRONTEND_URL,
        'http://localhost:3000',
        'http://127.0.0.1:3000'
    ].filter(Boolean);

    const origin = req.headers.origin;

    res.setHeader('Vary', 'Origin');

    if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(204).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({
            error: 'Método não permitido.'
        });
    }

    try {
        const movies = await fetchMovies('/movie/popular');

        return res.status(200).json({
            results: movies
        });
    } catch (error) {
        console.error('Erro ao buscar filmes populares:', error);

        return res.status(502).json({
            error: 'Não foi possível carregar os filmes populares.'
        });
    }
}
