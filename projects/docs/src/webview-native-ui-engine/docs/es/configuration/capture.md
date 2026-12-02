---
title: "Momento de la captura"
sourceRevision: "d8fdcbd1f3e1cbbf7c658054109d1ceca1c924c0b9c2800d05ca8111d7904a23"
---

# Configurar el tiempo de captura

Use `captureDelayMs` si un control nativo notifica una actualización antes de que se estabilice su apariencia, como ocurre con el resaltado al seleccionar una pestaña. Es una opción de registro que comparten Capacitor y Cordova y que también admite la API de bajo nivel `createWebProjection`. El valor predeterminado es **50 milisegundos**. Se admite cualquier número finito no negativo hasta el límite del temporizador del navegador, 2 147 483 647 ms.

En los hosts nativos que detectan el contacto, la solicitud de captura queda preparada de inmediato. Durante la espera configurada, el host nativo toma muestras de la geometría del control. Si detecta contacto, puede adelantar la captura. Los demás hosts aplican debounce a la preparación en la Web. Un rectángulo estable no garantiza que la animación visual haya terminado.

Hasta que estén listos los nuevos píxeles, la última imagen completada puede seguir disponible si se conserva el control del elemento de origen y la disposición sigue siendo válida. Al abrir una capa superpuesta se utiliza una imagen válida o se recurre a la presentación web, sin esperar a que termine el intervalo de debounce. Un retardo mayor puede hacer que la imagen anterior permanezca visible durante más tiempo.

Elija el retardo según cómo responda el control a la selección, a una segunda selección y a las actualizaciones sucesivas. Las animaciones de Liquid Glass no tienen una duración universal, y un contenido que cambia continuamente puede no llegar a producir una imagen estable. Consulte el orden de captura, la política de interacción y los eventos de temporización en [Captura previa a la interacción](../advanced/preinteraction-capture.md).
