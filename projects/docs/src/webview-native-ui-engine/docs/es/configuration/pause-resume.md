---
title: "Pausar y reanudar superposiciones personalizadas"
sourceRevision: "6bc991883033a91a4b656683f020629a717ca2d9bec6de1070bbe4acdef407f6"
---

# Cubra el panel UI con una superposición web personalizada.

Utilice `pause()` antes de presentar un modal personalizado o `div` por encima del UI nativo.
`resume()` cuando se cierre. Para las superposiciones de Ionic, utilice el mecanismo automático.
[Integración con Ionic](ionic-overlays.md), que comparte esta coordinación, pero solo
Cubre las superficies que se encuentran detrás de la superposición.

## Autores de plugins: reexporten las funciones del Engine.

```ts
export { pause, resume } from '@webview-native-ui/engine';
```

Las funciones comparten un mismo número de pausas en los plugins y paquetes habilitados para Engine.
El mismo documento. No se necesita ningún método de envoltorio ni plugin nativo.

## Autores de aplicaciones: asigne cada pausa a un resumen.

```ts
import { pause, resume } from 'your-plugin';

pause();
try {
  await showCustomModal();
} finally {
  resume();
}
```

`showCustomModal()` debe ejecutarse cuando el modal se cierra. En los modales basados en eventos,
Llamar a `resume()` en caso de despido, cancelación o fallo. Utilizar una pareja por cada overlay.
Incluso con múltiples plugins, los sobreimpresiones anidadas necesitan su propia pareja.

Una pausa reemplaza las superficies nativas visibles con imágenes web preparadas o con su estado normal.
fallback web. Las superficies ocultas permanecen ocultas. La función `resume()` finaliza el proceso.
La solicitud, preservando la intención de presentación de cada plugin y el estilo Ionic restante.
Cobertura de superposición.

El contador no rastrea a los llamantes ni las llamadas individuales. Se necesita una función adicional `resume()`.
while paused can release another overlay's request; only a `resume()` at zero has
No tiene efecto. Cada propietario debe liberar exactamente una vez por cada pausa que solicite.

Ambas funciones devuelven resultados de inmediato, sin esperar a que se produzcan los reconocimientos nativos o
Pintura. Regresar de `pause()` no significa que la versión nativa de UI ya haya cambiado.
Detrás de la superposición de la Web; puede permanecer en frente hasta que se complete el traspaso.
La definición final de `resume()` retrasa la restauración nativa hasta el segundo fotograma de la animación.
Permite la eliminación de la superposición para que la pintura se realice sin garantizar la terminación completa del compositor.
Llámalo después de quitar la superposición o de completar.
La animación de despido. Una nueva función `pause()` cancela una restauración pendiente.
Llamar a `pause()` justo antes de un `window.alert()` bloqueante, por lo tanto, hace…
No garantizamos una transferencia completa. No detectan automáticamente los superposiciones personalizados.
