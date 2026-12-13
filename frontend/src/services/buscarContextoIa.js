import { supabase } from '../supabase/cliente';
import { generarEmbedding } from './geminiService';

const SIN_RESULTADOS = "No se encontraron movimientos financieros históricos relacionados con esta consulta.";

export const buscarContextoIa = async (
    preguntaUsuario,
    { threshold = 0.3, matchCount = 7, signal } = {}
) => {
    if (!preguntaUsuario?.trim()) {
        return SIN_RESULTADOS;
    }

    const vectorPregunta = await generarEmbedding(preguntaUsuario, signal);
    const consulta = supabase.rpc('buscar_contexto_ia', {
        query_embedding: JSON.stringify(vectorPregunta),
        similarity_threshold: threshold,
        match_count: matchCount
    });
    const { data: filasContexto, error } = await (signal ? consulta.abortSignal(signal) : consulta);
    if (error) throw error;

    return filasContexto?.length
        ? filasContexto.map(m => `- ${m.datos_legibles}`).join('\n')
        : SIN_RESULTADOS;
};
