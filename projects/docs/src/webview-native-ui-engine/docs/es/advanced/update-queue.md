---
title: "Serialización de actualizaciones y recuperación"
sourceRevision: "04fa29373a7332571832d110c95c91ce905742829895c92dfdffcd1c43ac0a4b"
---

# Serializar actualizaciones de estado y recuperar un reconocimiento perdido

Use `createNativeUpdateQueue` cuando un renderizador lea el estado del DOM de forma asíncrona y envíe actualizaciones nativas. La cola agrupa las solicitudes mediante `requestAnimationFrame`. Una ráfaga de eventos produce una sola lectura del estado actual. Si llegan solicitudes mientras esta se ejecuta, se programa otra pasada sin superponer las lecturas. El uso de la cola es opcional y no modifica los registros nativos ni las demás API de proyección. Conserve su planificador si necesita otra frecuencia o política de recuperación.

Por ejemplo, el tamaño, la selección y el DOM pueden cambiar en un mismo fotograma mientras la actualización nativa anterior aún espera confirmación. Ponga en cola una sola lectura del estado actual. Si se pierde la confirmación del puente, concilie el estado antes de reanudar las actualizaciones. Nunca utilice esta cola para reintentar una compra, repetir un clic ni volver a cargar un anuncio.

```ts
import { createNativeUpdateQueue } from '@webview-native-ui/engine';

const updates = createNativeUpdateQueue(window, {
  async update(send) {
    const state = await renderer.readCurrentState();
    const reply = await send(
      () => renderer.sendState(state),
      (reply) => {
        if (reply.revision !== state.revision) throw new Error('Revision mismatch');
      },
    );
    if (reply) renderer.accept(state, reply);
  },
  retry: () => renderer.invalidateLastAcceptedState(),
  failed: (error) => renderer.stopAndRestoreFallback(error),
  reconnect: true,
});

// From existing layout/content notifications:
updates.request();
// After the existing connection check has reconciled native session/revision:
updates.reconnected();
// At renderer teardown:
updates.destroy();
```

`renderer` representa el código existente de la integración. Llame a `send` de forma secuencial durante cada actualización y solo para enviar estado reemplazable. No lo use para clics, acciones de selección, compras ni solicitudes al SDK. Si un envío falla, la cola omite los envíos restantes y solicita una nueva actualización que lea el estado actual. Si esta también falla, la opción `reconnect: true` hace que la cola espere una confirmación externa de la conexión. Sin esa opción, el fallo es definitivo. Si la confirmación de una actualización es inválida, la cola espera de inmediato a que se concilie el estado. Tras la conciliación, otro intento fallido u otra confirmación inválida pone fin a la recuperación. Una actualización completa sin errores restablece el número de intentos disponibles. La cola no sondea la conexión ni crea suscripciones.

Configure los tiempos de espera en la capa de transporte. Agotar el tiempo de espera no cancela la llamada nativa en curso. El renderizador nativo debe rechazar las revisiones obsoletas, y la comprobación de conexión debe conciliar el estado actual antes de darla por recuperada. Al liberar la cola, se descartan los resultados tardíos y se impiden futuras actualizaciones. Una operación nativa ya enviada no se puede deshacer. Use `dirty` para descartar mediciones obsoletas del DOM, `running` para posponer la conciliación de la conexión durante una actualización y `waiting` para detectar una recuperación pendiente. El renderizador sigue siendo responsable de asignar las revisiones, decidir qué geometría acepta y elegir la estrategia de respaldo.
