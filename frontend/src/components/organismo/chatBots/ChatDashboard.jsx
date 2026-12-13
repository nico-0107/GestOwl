import { useCallback, useEffect, useRef, useState } from 'react'
import { ChatMessages } from './ChatMessages.jsx'
import { ChatInput } from './ChatInput.jsx'

import { useChatsQuery } from '../../../hook/useChatsQuery.js'
import { useAuth } from '../../../hook/useAuth.js'
import { buscarContextoIa } from '../../../services/buscarContextoIa.js'
import { generarRespuestaStream } from '../../../services/geminiService.js'

export function ChatDashboard() {
  const { user } = useAuth();
  const { chats, insertarMensajes, isErrorChats } = useChatsQuery();
  const [draft, setDraft] = useState('')
  const [streamingMessage, setStreamingMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [pendingUserMsg, setPendingUserMsg] = useState(null);
  const scrollRef = useRef(null)
  const abortControllerRef = useRef(null)

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (chats.length > 0 || pendingUserMsg || streamingMessage) scrollToBottom()
  }, [chats, pendingUserMsg, streamingMessage, scrollToBottom])

  // Cancela cualquier stream en curso si el componente se desmonta
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  /*AQUI PROCESAMOS EL ENVÍO DE MENSAJES ENTRE EL USUARIO Y LA IA*/
  const handleSend = useCallback(async () => {
    const text = draft.trim()
    if (!text || !user?.id || abortControllerRef.current) return

    setDraft('')
    setErrorEnvio(null)
    setStreamingMessage('...');
    setIsStreaming(true)

    // 1. Crear el mensaje del usuario para persistir
    const userMsg = {
      usuario_id: user.id,
      role: 'user',
      content: text
    }

    // Lo mostramos de inmediato en pantalla, sin esperar la respuesta de la IA
    // ni el guardado en Supabase. Uso un id temporal para el key de React.
    setPendingUserMsg({ ...userMsg, id: `pending-${Date.now()}` })

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const contextoFinanciero = await buscarContextoIa(text, { signal: controller.signal });

      if (controller.signal.aborted) return

      const resultStream = await generarRespuestaStream(text, contextoFinanciero, controller.signal);

      let respuestaCompleta = '';
      setStreamingMessage(''); // Limpiamos el "..."

      for await (const chunk of resultStream) {
        if (controller.signal.aborted) return
        respuestaCompleta += chunk.text ?? '';
        setStreamingMessage(respuestaCompleta); // Actualiza la pantalla en tiempo real
      }

      if (controller.signal.aborted) return

      if (!respuestaCompleta.trim()) {
        throw new Error('El asistente no devolvió contenido.')
      }

      // 6. Crear el mensaje de la IA para persistir
      const aiMsg = {
        usuario_id: user.id,
        role: 'assistant',
        content: respuestaCompleta
      }

      // 7. Guardar el par de mensajes en Supabase mediante TanStack Query
      await insertarMensajes([userMsg, aiMsg]);
      if (controller.signal.aborted) return
      setStreamingMessage(''); // Limpiamos el temporal, React Query ya pintará el definitivo
      setPendingUserMsg(null); // el mensaje real ya viene en `chats`

    } catch (error) {
      if (controller.signal.aborted) return
      console.error('Error en el flujo del asistente:', error.message);
      setStreamingMessage('');
      setPendingUserMsg(null);
      setDraft(text); // devolvemos el mensaje al usuario para que no lo pierda
      setErrorEnvio('No se pudo obtener respuesta del asistente. Intenta de nuevo.')
    } finally {
      if (!controller.signal.aborted) {
        setIsStreaming(false)
      }
      abortControllerRef.current = null
    }
  }, [draft, user, insertarMensajes])

  const mensajeError = errorEnvio ?? (isErrorChats ? 'No se pudo cargar el historial del chat.' : null);

  const mensajesAMostrar = [
    ...chats,
    ...(pendingUserMsg ? [pendingUserMsg] : []),
    ...(streamingMessage ? [{ id: 'stream', role: 'assistant', content: streamingMessage }] : []),
  ]

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-linear-to-b from-bg-primary to-bg-secondary font-sans text-foreground antialiased ">
      <ChatMessages
        messages={mensajesAMostrar}
        scrollRef={scrollRef}
      />
      {mensajeError && (
        <div className="mx-auto mb-2 w-full max-w-3xl px-4">
          <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-600">
            {mensajeError}
          </p>
        </div>
      )}
      <ChatInput
        value={draft}
        onChange={setDraft}
        onSend={handleSend}
        disabled={isStreaming}
        placeholder={isStreaming ? "El asistente está analizando tus finanzas..." : "Pregunta sobre finanzas, presupuesto o movimientos…"}
      />
    </div>
  )
}
