---
title: "Elige una API avanzada"
sourceRevision: "a9d93a094557880d1c338b5495ad9cf3782e319b2f2aa728b87258d609391804"
---

# API avanzadas

El registro básico ya incluye medición, captura y reconocimiento del proceso de transferencia.
No agregue un segundo gerente de proyección para el mismo host. Utilice el siguiente APIs.
Cuando el renderizador ya posee el trabajo correspondiente y necesita coordinarlo:

| Se necesita                                                                       | API / guía                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aplique la colocación nativa diferida justo antes de que una vista Android opaca devuelva el resultado. | `beforeNativeReveal`, `updatePlacement`, `isProjecting` y `bindProjectionPlacement`; véase [Transferido para colocación en Android](android-placement.md#final-placement-when-returning-from-an-opaque-image-android)Ambos callbacks por defecto no requieren ningún trabajo de colocación personalizado. |
| Gestionar páginas independientes o modales que contengan múltiples controles nativos.     | `createWebProjectionSurface` / `createWebProjectionSurfaces`; véase la documentación del desarrollador. [Guía de renderizador](renderer.md).                                                                                                                                                          |
| Coordenar varios contenedores de respaldo en una única transacción nativa.           | `createWebProjectionBatch`; Ver [Traslado por lotes](web-projection.md#multiple-fallbacks-in-one-native-transaction).                                                                                                                                              |
| Ajustar un modelo de propiedad existente que los ayudantes no puedan expresar.        | `createWebProjectionScope` / `createWebProjection`; véase [Proyección de nivel bajo](web-projection.md).                                                                                                                                                            |
| Serializar actualizaciones de estado reemplazables y recuperar un reconocimiento perdido     | `createNativeUpdateQueue`; Ver [Programación y recuperación de actualizaciones](update-queue.md).                                                                                                                                                                             |
| Implementar el puente nativo para un renderizador personalizado.                          | Métodos `handle` de Snapshot-manager; ver [Traslado nativo](native-handoff.md).                                                                                                                                                                                   |
| Desplazar un feed con un arrastre que comienza en una vista de SDK.                          | `NativeUIScrollHosting`; véase [Alojamiento de desplazamiento nativo](native-scroll-hosting.md).                                                                                                                                                                               |

Estas son opciones de integración, no pasos adicionales para completar una operación normal.
Configuración de `NativeUIProjection`. Mantener las acciones de negocios, la interacción con el SDK y la aplicación.
Notificaciones en el complemento consumidor.

[Descripción general de la documentación](../README.md)
