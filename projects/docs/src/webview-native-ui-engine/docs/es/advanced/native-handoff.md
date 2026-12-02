---
title: "Transferencia al control nativo"
sourceRevision: "7d0e0f7de1f9aa0d9948181bc17192947c2a98c334baa6abe09fce271e56729a"
---

# Transferencia nativa para renderizadores personalizados

Un renderizador existente debería reenviar sus mensajes `WebProjectionRequest` ordenados.
al método `handle` del gestor de instantáneas nativo. Esto mantiene la validación de solicitudes,
Conversión de coordenadas de CSS a nativa, transferencia de imágenes en caché y eliminación de copias en
El motor. El puente sigue siendo el método Capacitor o Cordova propio del plugin; el
La motoría no depende del objeto de llamada de ningún framework.

Por ejemplo, un renderizador ya envía los botones de la barra de herramientas como una actualización nativa y
Sabe qué vistas pertenecen a cada grupo de botones. Envía los mensajes de transferencia de imagen hacia
`handle`, en lugar de reimplementar la conversión de coordenadas y la copia de retiro.
Cada grupo. Mantenga la elegibilidad de captura del grupo y el diseño normal en ese
Renderer: El motor no puede inferir qué vistas hermanas pueden ocultarse juntas de manera segura.

Llamar al ciclo de vida de vista y de instantáneas APIs en el hilo principal/UI. Proporcione dos renderizadores.
callbacks: `frames(ids, revision)` devuelve los límites actuales que son válidos, y `views(ids)`
Devuelve las vistas nativas completas que pueden ser ocultadas juntas de manera segura. Devuelve vacío.
Límite o `nil` / `null` cuando esa operación no está disponible. Los límites utilizan **puntos
Relativo a WebView en iOS** y **Píxeles físicos relativos al WebView.
Android**. El motor verifica que los IDs medidos coincidan exactamente con los solicitados.

```swift
snapshots.handle(request, in: webView,
    frames: { ids, revision in renderer.measure(ids, at: revision) },
    views: { ids in renderer.viewsAllowedToHide(ids) },
    complete: reply)
```

```kotlin
snapshots.handle(request, activity.window, webView,
    frames = { ids, revision -> renderer.measure(ids, revision) },
    views = { ids -> renderer.viewsAllowedToHide(ids) },
    complete = { result ->
        result.fold(onSuccess = reply, onFailure = reject)
    })
```

`renderer` y `reply` son los códigos de diseño existentes del plugin y sirven como puente entre diferentes componentes.
Llamada de callback de finalización. En Android, reenviar un `Result` fallido al puente.
Llamada de callback de rechazo (`reject` anterior); en Web, se utiliza ese fallo para abandonar la imagen.
Y reconciliar la presentación. No reconocer un límite de dibujo fallido como
Éxito. `frames` pueden ejecutarse repetidamente mientras la geometría se ajusta; esto es necesario.
Reverificar la revisión solicitada y verificar la elegibilidad. No se permite que se modifique el diseño.
Si múltiples controles comparten un contenedor nativo, `views` deben rechazar un conjunto parcial.
Eso ocultaría los controles que no están capturados. El Motor no puede inferir esa relación.
Regístrese como observador de ventanas del gestor de snapshots y envíe todos sus eventos completos; consulte [captura previa a la interacción](preinteraction-capture.md#window-integration). No agregue notificaciones de toque duplicadas a nivel de clip.

`cover` instala los píxeles preparados antes de ocultar esas vistas. Las partes de destino son…
Validado contra el token almacenado y utilizado tanto para la cubierta como para la restauración, por lo que al mover
Una superficie preparada no reutiliza una posición antigua. Transferencias inválidas o no disponibles.
return `shown: false`. `painted` y `restored` retire only the corresponding copy;
Android espera a que el dibujo en la web esté listo. `release` y `reset` liberan los recursos.
Recursos. Ninguna captura comienza en la cubierta o en la ruta de restauración.

El renderizador sigue realizando su actualización nativa habitual entre `restore` y…
Reconocimiento de actualización aceptado. Antes de esa actualización, llamar a `restoreControls()` en
iOS o `restoreViews()` en Android para deshacer solo los cambios de ocultamiento del Engine. Esto
No es una orden para diseñar o revelar contenido de plugins arbitrario. Mantén el normal.
Política de visibilidad y ubicación en el renderizador.

### Primitivas de snapshot directas

Utilice estos solo cuando su integración realiza la colocación nativa durante el proceso de transferencia. `NativeUIProjection` utiliza las mismas operaciones con la colocación específica del registro y las políticas de vista opaca. No duplique la conversión ni copie la retirada al reenviar las solicitudes a `handle`.

- Convierta el destino `parts` de píxeles CSS utilizando `webView.bounds.width / viewportWidth` en iOS o `webView.width / viewportWidth` en Android. Pase los marcos a `cover` y `restore`; si no hay partes para cubrir, se mantendrá la posición capturada. Ninguna de estas operaciones captura nuevos píxeles.
- `transient: true` separa una superficie en movimiento del `coveringToken` del fondo. Se pueden reutilizar píxeles mientras que las dimensiones y posiciones de la fuente se mantengan inalteradas en relación a su alcance; el movimiento dentro de un alcance fijo invalida el diseño.
- Retire la copia de la entrada después de que el dibujo web esté listo: `retireCopy(token)` en iOS, `retireCopyAfterWebDraw` en Android.
- Para retirar, llame a `restore`, deshaga el ocultamiento del motor con `restoreControls()` / `restoreViews()`, y aplique el diseño nativo normal. Retire la copia de retorno después de que la actualización nativa y la preparación para el dibujo en la web estén completadas, utilizando `retireCopy` con `entry: false` / `entry = false`. Android puede enviar `painted` y `restored` a `handle` para reutilizar el manejo de la preparación y la rechazo.
- Use `release(token)` para emitir tokens de lanzamiento. Utilice `reset()` solo para la eliminación del propietario, y `close()` en Android para desactivar el codificador. Nunca reajuste las capturas de otro dispositivo.

Si faltan capturas o si el uso del renderer es el de reemplazo habitual, utilice el método correspondiente. Consulte el [contrato de solicitud web](web-projection.md#multiple-fallbacks-in-one-native-transaction) para conocer los payloads.

Para la adquisición antes de la entrada nativa, orden de stop-before-measure, invalidación
Y en cuanto a eventos de tiempo, utilice [pre-interaction capture](preinteraction-capture.md).
Las limitaciones de captura, incluyendo los materiales dependientes del fondo, están documentadas en
[Límites de la plataforma](../reference/platforms.md).

## Seguimiento nativo del desplazamiento

Un control nativo dentro de una lista que se desplaza en la web, de otra manera, necesitaría un nuevo posicionamiento.
Mensajes a medida que la lista se mueve. Utilice estas asignaciones solo cuando el renderizador ya
Tiene una reconciliación de desplazamiento única: una vista de desplazamiento con sobrecarga para iOS que se puede combinar de manera única.
Llevar el contenido nativo con él. El desplazamiento anidado o ambiguo debe utilizar el método habitual.
Se recomienda usar fallback en lugar de asociar contenido con el propietario de desplazamiento incorrecto.

`readScrollPlacement(element, owner, identify)` mide un propietario de desbordamiento no transformado. `createScrollBindings()` valida la reutilización y detecta movimientos mientras la adquisición espera a ACK. Mantén `reuse` fuera de las firmas de deduplicación de diseño; describe el estado de reconocimiento, no el diseño.

En iOS, `NativeUIScrollBindings.replace` agrupa las fuentes por propietario y vincula únicamente un `UIScrollView` que coincida claramente. `update()` aplica posiciones y recortes sin reconstruir el contenido. `NativeUIClippedView` conserva las dimensiones completas del contenido, pero restringe los píxeles visibles y el test de golpes.

Un encuadre establecido rechazado por el nativo pierde la propiedad y puede ser adquirido recientemente a través de… **mismo** Ruta de actualización/ACK. Una adquisición nueva que falla permanece en la opción de respaldo hasta que se produzca un evento relevante de diseño/desplazamiento final. Nunca se debe agregar un ciclo de reintento inmediato ni reproducir las acciones del usuario. Un cambio en las propiedades del marco no recalibra una origen de coordenadas establecido.

Se utiliza la jerarquía de desbordamiento interna de WKWebView, sin nombres de clases privados. No se pueden enlazar vistas que faltan o sean ambiguas, ni se puede realizar desplazamiento anidado, desplazamiento del documento, transformaciones no compatibles, recortes de forma, ni se puede enlazar con un propietario en movimiento no confirmado. No reclame soporte solo porque existe un `UIScrollView`. Para gestos que comienzan dentro de vistas del SDK, opte por [hosting de desplazamiento nativo](native-scroll-hosting.md) en lugar de agregar otra implementación de redirección de gestos. El comportamiento de accesibilidad del SDK sigue siendo específico para cada renderizador.

### Captura únicamente para el renderizador en iOS

Una solicitud `prepare` puede especificar `captureMode: 'view'` para dibujar únicamente las vistas del renderizador devueltas por el selector de vistas, conservando los píxeles transparentes fuera de su material. El valor por defecto sigue siendo la captura de la ventana compuesta. La captura únicamente del renderizador puede cambiar u omitir el desenfoque y la refracción dependientes del fondo; no garantiza la transparencia dentro de una superficie de vidrio. Las vistas del renderizador que faltan, están ocultas o se han separado rechazan la preparación. Android y las versiones anteriores de los binarios nativos mantienen su ruta de captura existente.

El movimiento de superficies DOM puede proporcionar un layer de transferencia de ventana fija a través de `WebProjectionOptions.imageSurface` (`HTMLElement`). La proyección web marca sus solicitudes de preparación con `imageSurface: 'web'`, de modo que la ocultación nativa preserve el diseño del renderizador. Esto cambia la ubicación, pero no el protocolo de transferencia: cada superficie utiliza la misma entrada nativa temporal y devuelve copias. Durante el movimiento, las imágenes DOM decodificadas permanecen en su superficie de origen, por lo que su transformación las transporta. La traducción no invalida su captura reutilizable; las dimensiones se comparan a una resolución de píxeles de visualización, mientras que los cambios en el tamaño real y la fuente aún la invalidan. En iOS, cada parte de la imagen incluye opcionalmente `anchorBounds` relativo a la recorte de la imagen, en unidades de ventana. Los renderizadores pueden proporcionar `anchorFrames` para controles compuestos, como el primer elemento de la barra de herramientas en un grupo. Los objetivos en movimiento utilizan estos límites para mantener el relleno de captura sin mezclar las coordenadas nativas en el momento de la captura con la ubicación posterior en DOM.

Mantener la propiedad del renderizador y la fuente durante la proyección. La entrada común y
El protocolo mencionado anteriormente sigue aplicándose; `imageSurface` cambia la ubicación, no la imagen.
lifetime. `layoutFrame(target, part, parts)` supplies current anchor placement
Desde el grupo capturado y no posee visibilidad. Llamar
`updated(token, ids, revision)` solo para la actualización nativa aceptada; una revisión
Más reciente que la solicitud de retorno, la imagen mostrada se elimina. Elegibilidad para la reutilización del caché.
Y la imagen que se muestra actualmente permanecerá separada.

En iOS, utilice `NativeUICoveredSnapshots.concealPixels(in:)` en la cadena principal cuando el diseño debe seguir siendo medible. Este método enmascara los píxeles e inhabilita la interacción/accessibilidad, sin cambiar `isHidden` ni la geometría del elemento. La clausura que devuelve es idempotente; las asignaciones de alquiler superpuestas restauran la máscara original y las banderas solo después de que termine la última asignación de alquiler. Tanto la captura compuesta como la captura únicamente para el renderizador utilizan la misma copia nativa y contrato de finalización del dibujo.

## Codificación e reutilización de imágenes

La codificación PNG está incluida en los paquetes nativos; los consumidores no necesitan Rust ni
Un NDK. iOS conserva los metadatos de Display P3 y ICC de 16 bits. Android utiliza Rust.
Codificador para imágenes opacas en sRGB y su codificador de plataforma para entradas no compatibles.
Los fallos de codificación mantienen la opción de plataforma alternativa.

Las capturas explícitas de renderer-view pueden reutilizar imágenes inmutables cuando el contenido
La revisión y el estado de vista válido no han cambiado. Aumente la revisión cada vez que…
Cambios en el arte, incluyendo cambios en la animación o el fondo que afecten los materiales.
No incluya contenido que dependa del contexto en la reutilización, sin realizar el seguimiento de esos cambios.
Las capturas compuestas por defecto en iOS no activan esta caché de renderizador-vista.

Las respuestas nativas reconocen los píxeles reutilizados con `reused: true`. Solo entonces se puede…
La web reutiliza la imagen decodificada para la misma URL y destino; otras respuestas se mantienen.
El comportamiento existente de carga/descodificación. Los tokens poseen alojamientos separados en archivos compartidos.
Seguir liberando tokens retirados y restablecer al gerente en el proceso de desmontaje del propietario.
