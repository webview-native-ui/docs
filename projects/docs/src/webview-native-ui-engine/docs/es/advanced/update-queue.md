---
title: "Serialización de actualizaciones y recuperación"
sourceRevision: "04fa29373a7332571832d110c95c91ce905742829895c92dfdffcd1c43ac0a4b"
---

# Serializar actualizaciones de estado y recuperar un reconocimiento perdido

Use `createNativeUpdateQueue` cuando un renderizador lee el estado del DOM de forma asíncrona y
Envía actualizaciones nativas. Los brotes de eventos deberían producir una lectura del estado actual, y una
La segunda lectura no debe superponerse con la pasada anterior. Este ayudante es opcional: realiza
No se deben cambiar las registraciones nativas ni otras proyecciones APIs. Se mantiene el planificador existente.
Si el renderizador necesita una cadencia o política de recuperación diferente. La cola agrupa las solicitudes en...
`requestAnimationFrame`: Las solicitudes que llegan durante un ciclo activan un nuevo ciclo posterior.

Por ejemplo, un cambio de tamaño, una actualización de la selección y una mutación en el DOM llegan en un mismo frame.
Mientras que la actualización nativa anterior aún está esperando confirmación. Coloque en cola.
En lugar de iniciar lecturas sobrepasadas, utilice el paso de estado fresco. Si el puente pierde un
Reconocimiento, reconciliar el estado actual antes de restaurar las actualizaciones; nunca utilizar esto.
Haga clic en “Cola” para intentar realizar la compra nuevamente, o haga clic en un anuncio para cargarlo.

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

`renderer` representa el código existente de la integración. `send` se utiliza únicamente para…
Estado reemplazable, llamado secuencialmente dentro de un paso de actualización, nunca se hace clic.
Acciones de selección, compras o solicitudes de SDK. Una envío fallido omite los envíos restantes de ese paso y solicita uno nuevo.
Se trata de un paso, no de una repetición de su carga útil. Si eso también falla, `reconnect: true` espera.
Un manos a la obra externo; sin él, la cola informa de una falla terminal. Es inválido.
La reconocimiento espera la reconciliación de inmediato. Después de la reconciliación, otro
Un intento fallido o una confirmación inválida es terminal; una actualización completamente exitosa reinicia el proceso.
Presupuesto de recuperación. La cola no instala un poller de conexión ni suscripciones.

Mantener los tiempos de espera en el transporte. Un tiempo de espera no cancela una operación subyacente.
Llamada nativa: el renderizador nativo debe rechazar las revisiones obsoletas, y la conexión
Es necesario reconciliar el estado actual antes de declarar la recuperación. La eliminación suprime.
Envía los resultados tarde y en pasos futuros; no es posible deshacer una operación nativa que ya se ha enviado.
Utilice `dirty` para rechazar mediciones DOM obsoletas, `running` para posponer la conexión.
Reconciliación durante un paso, y `waiting` para detectar una recuperación pendiente.
El renderer sigue teniendo la responsabilidad de asignar revisiones, aceptar geometrías y aplicar políticas de respaldo.
