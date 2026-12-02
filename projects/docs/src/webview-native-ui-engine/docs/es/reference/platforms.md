---
title: "Captura y límites de plataforma"
sourceRevision: "c6556771ed52237e7c10f90555c3fe868004eea01a813d1d58544503419b7446"
---

# Captura y límites de plataforma

Elija la configuración de captura y fallback para la superficie nativa real. Comience con
[Contrato de proyección](projection.md) y [guía de configuración](../configuration/README.md);
Esta documentación del desarrollador describe el comportamiento y los límites de la plataforma, pero no incluye pasos adicionales de configuración.

Una tarjeta opaca en un feed y un control de jugador translúcido necesitan captura diferentes.
Selecciones. Solo dibujar la carta puede evitar capturar contenido vecino; dibujar
El control translúcido, por sí solo, pierde el fondo con el que se mezcla. Utilice los casos.
Abajo, se puede elegir el comportamiento de captura, y se mantiene un fallback web para el contenido que…
No se puede capturar. Estas opciones preservan los píxeles disponibles, no el video en vivo o
Todos los efectos del compositor de la plataforma.

## Modos de captura de Android

Para vistas de SDK de Android opacas y que pueden ser renderizadas por software, utilice
`captureMode = NativeUIProjection.CaptureMode.VIEW` junto con una indicación explícita
La política `failedFallback` (`WEB`, a menos que el consumidor mantenga una colocación nativa). Esta solo extrae la vista de…
Píxeles sin relleno alrededor, por lo que el recorte de un anuncio parcialmente visible no puede ser capturado.
En una barra de herramientas o en contenido adyacente. Video, SurfaceView, vistas translúcidas y contenido.
La compilación que requiere Window debe mantener el modo `COMPOSITED` predeterminado. El consumidor
Se debe proporcionar un host DOM correspondiente y cortado para la vista completamente opaca; arbitrario nativo.
Las máscaras de contorno, las transformaciones y el recorte personalizado no se reproducen.

Los píxeles VIEW se almacenan en caché por la identidad nativa del View, las dimensiones y la revisión del contenido.
El desplazamiento normal mantiene la imagen web decodificada y actualiza la posición sin
Captura, codificación en PNG, o decodificación de imágenes. La imagen cubre el marco del host.
Origen local (0, 0), independientemente de la latencia de reconocimiento de la ubicación nativa.
Las imágenes opacas permanecen pintadas debajo de la vista nativa en vivo entre los desplazamientos.
Antes de ocultar esa vista, el motor espera a que WebView esté listo visualmente y que se realice un dibujo;
VIEW no crea copias de imágenes de entrada o salida nativas. El reconocimiento de la salida se espera.
A través del dibujo nativo y del siguiente fotograma de animación. Una verificación de generación previene esto.
Un llamado de retorno retrasado de la cubierta, que se envía después de ocultar el contenido después de la restauración o suspensión.

El bitmap nativo se recicla después de la codificación en formato PNG en modo VIEW; el formato PNG se decodifica.
La imagen web sigue almacenada en la memoria caché. Las notificaciones de actualización del plugin avanzan la revisión del contenido:
Notifique una actualización cada vez que cambie el contenido, sin reemplazar la Vista. Reemplazar la
La registración, la navegación de WebView, el restablecimiento o la cierre eliminan la caché. La codificación se mantiene.
Fuera del hilo UI; la vista del dibujo y la propiedad del caché permanecen en él, junto con lo que ya existe.
Límite de 8 millones de píxeles.

COMPOSITED conserva copias de transferencia nativas para el contenido translúcido. Las copias de entrada esperan.
Para la preparación visual de WebView y una animación antes de la retirada. Si la entrada dura 500 ms
La fecha límite expira, la vista nativa se restaura antes de que la copia se elimine, y se procede a un proceso tardío.
El reconocimiento de pintura es rechazado.

## Biblioteca para Android

Android utiliza una biblioteca Gradle Android, distribuida como un archivo AAR a través de Maven, en lugar de la registración de un plugin Capacitor. Las coordenadas de publicación son `io.github.webview-native-ui:engine:<version>`. Construya y verifique la publicación local en Maven con:

```sh
android/gradlew -p android testDebugUnitTest assembleRelease connectedDebugAndroidTest publishReleasePublicationToVerificationRepository
```

`NativeUIClippedView` es una herramienta de bajo nivel que aplica la posición y el recorte proporcionados por el llamador, sin restablecer las dimensiones inalteradas. `NativeUIProjection` gestiona el cambio de imagen y su restauración; no utiliza esta herramienta para diseñar el renderizador. El plugin que la utiliza tiene el control sobre la colocación y las actualizaciones de tamaño nativas. Android no reclama una asociación de desbordamiento de estilo WKWebView. Las registraciones de nivel superior comparten un observador de ventana que preserva la entrada original del SDK y elimina solo esa registración al finalizar.

`NativeUISnapshots` prepara imágenes PixelCopy compuestas y archivos locales PNG, y luego los cubre/restaura desde esa caché. La codificación se realiza en el hilo UI; solo se realiza una preparación por propietario. Se notifica al plugin sobre los cambios visuales y la interacción, y se liberan tokens al finalizar el proceso. Todas las llamadas de vista/lifecycle se ejecutan en el hilo UI. El plugin conserva la política de revisión, elegibilidad y fallback.

Para el orden de entrada del SDK, observación personalizada de la ventana, invalidación visual pendiente
Y para la limpieza, véase [captura de pre-interacción](../advanced/preinteraction-capture.md).
Ese contrato se comparte con las registraciones de SDK; los hosts personalizados reenvían todo su contenido.
Se utiliza un diccionario de eventos en lugar de mantener un segundo observador de toque.

Después de que los píxeles web preparados se muestren o se retiren, `NativeUIWebReadiness.prepare` verifica si está listo para el dibujo posterior de WebView. Su predicado `current` debe validar la sesión que lo posee, la generación de la fuente y la revisión de la imagen. La copia nativa temporal cubre este traspaso asincrónico; el inicio de la superposición en sí no espera. Ni el reconocimiento del puente ni esta llamada de backticks demuestran una presentación física en la pantalla.

Una imagen opaca puede permanecer bajo una vista nativa opaca entre los cambios de manos, pero
Esa política no debe aplicarse a controles translúcidos: dibujar un controle translúcido
Ver su propio aspecto capturado compondría el contenido dos veces. Elija
Capturar el comportamiento de la vista actual y el fondo, y validar el contenido completo.
Integración. Nunca sintetice clics a través de una imagen proyectada.

### Superficies translúcidas de Android

Usar COMPOSITED para superficies translúcidas e invalidarlo cuando el fondo
Cambios. Las copias de entradas evitan que el control en vivo se componga sobre su propia página web.
La imagen; las copias de retorno cubren la restauración nativa. Las llamadas ordenadas y la limpieza son…
Especificado en [transfer directa nativa](../advanced/native-handoff.md). Estas imágenes conservan
La grabación del fondo, no el video en vivo o una escena que cambia constantemente.

Los pruebas de integración para consumidores pertenecen a sus respectivos repositorios. Engine CI ejerce sus contratos en navegador, Swift y Android sin necesidad de realizar una consulta del renderizador.

## Precisión del color de la imagen en iOS

Las instantáneas de la ventana preparadas utilizan un mapa de bits de tipo Display P3 Float16 extendido durante la captura.
Y están codificados como 16-bit Display P3 PNGs en una cola de fondo. La proyección web
Muestra la imagen preparada directamente, sin necesidad de convertirla a Canvas o WebGPU. Nativo.
Tanto la entrada como las copias de retorno también utilizan el PNG descodificado, por lo que ambas partes comparten el mismo.
Píxeles preparados después de la conversión de color. Codificación y decodificación.
Permanecer fuera del proceso de transferencia de la superposición; los consumidores no necesitan una nueva configuración o dependencia.

Esto reduce la pérdida de color en contenido de amplio rango de colores, pero no garantiza que el resultado sea idéntico al original en Liquid.
Apariencia del vidrio: el compositing nativo y la conversión a PNG entero todavía pueden cambiar.
Píxeles. Una mayor precisión también aumenta la memoria de captura y el tamaño de la imagen. Los existentes
Se aplica la política de respaldo si la preparación falla. Android mantiene su camino de captura de plataforma.

### Liquid Glass captura las diferencias

Un control de Liquid Glass capturado puede verse diferente del control nativo en tiempo real.
Cuando se proyecta en WebView. Resaltado de borde reflectante y fondo.
La refracción o el borroso no se conservan completamente por el camino de captura. Color más alto
La precisión por sí sola no resuelve esta diferencia.

![Capturas de pantalla del dispositivo que comparan las barras de pestañas de UIKit capturadas y en tiempo real en iPhone e iPad](../assets/ios-native-capture-comparison.png)

Izquierda: **iPhone 15 Pro Max, iOS 27.2**Derecha: **iPad mini (6ª generación)
iPadOS 27.2**Cada captura de pantalla del dispositivo muestra lo que se ha capturado. **PNG de visualización de 16 bits P3
En WKWebView arriba** y el **Barra de tabulación de UIKit en vivo abajo**, en el mismo tamaño dentro de
Ese dispositivo. Para esta comparación, la imagen de pantalla del iPhone se redimensionó para que coincidiera con la del iPad.
La altura de las capturas de pantalla; su perfil de color compartido se conservó. Estos son resultados de dispositivos físicos, no capturas del Simulador.

La captura de pantalla del sistema conserva el aspecto en vivo, pero el nivel de la aplicación…
La captura no lo reproduce completamente. En el iPhone probado, la diferencia fue…
También presente cuando la imagen capturada sin codificar se muestra en su formato nativo.
`UIImageView`, antes de la codificación en PNG o la visualización en WebView. Dibujando todo el
El proceso de convertir `UIWindow` en un bitmap de ventana completa y luego recortarlo no mejoró la calidad del resultado.
Resultado comparado con el mapa de bits recortado del Motor.

Las capturas de pantalla del sistema son evidencia para esta comparación, no una alternativa al Motor.
Captura de backend. Estas capturas de pantalla se obtuvieron mediante herramientas de desarrollo.
El modo desarrollador está activado en los dispositivos. APIs para captura de pantallas de aplicaciones, como
ReplayKit requiere el consentimiento del usuario; tomar una captura de pantalla manualmente también requiere el consentimiento del usuario.
Acción. Recortar una captura de pantalla de un sistema preservará los píxeles capturados, pero…
No se deben eliminar estos requisitos de adquisición. Por lo tanto, el Motor no adopta
Esta ruta para los transferencias automáticas de UI: la proyección ordinaria no debe depender de
Modo desarrollador, acciones de captura de pantalla o un flujo de permisos para la grabación de pantallas. Ver
[Documentación de seguridad de ReplayKit de Apple](https://support.apple.com/guide/security/replaykit-security-seca5fc039dd/web).

Hemos reportado esta limitación a Apple y hemos solicitado una forma compatible de capturar
La apariencia completa sin iniciar una sesión de grabación de pantalla. Ver la
[Discusión en los foros de desarrolladores de Apple](https://developer.apple.com/forums/thread/853543).
Apple sugirió capturar un ancestro que incluya el contexto necesario;
La comparación en ventana completa mencionada anteriormente prueba ese enfoque. Esto sigue siendo algo observado.
Limitación de captura, no es una solución confirmada ni un compromiso de Apple. Verifique.
Controles translúcidos en dispositivos físicos, con los fondos que su plugin admite.

## Almacenamiento temporal y permisos de aplicación

Las imágenes preparadas se almacenan en el almacenamiento temporal privado de la aplicación. En iOS, se utiliza `FileManager.default.temporaryDirectory`. En Android, se crea `NativeUISnapshots` con una carpeta dentro de `context.cacheDir`; no se debe utilizar almacenamiento compartido ni externo. Ninguna de las plataformas necesita mostrar prompts de permisos para la biblioteca de fotos o el almacenamiento en este camino. No se requiere ningún plugin para el sistema de archivos Capacitor. Consulte [los directorios de la prisión de Apple](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html) y [el almacenamiento específico de la aplicación en Android](https://developer.android.com/training/data-storage/app-specific).

La función `Capacitor.convertFileSrc` asigna la URL de la imagen devuelta al servidor local de WebView. No otorga permisos de sistema de archivos y no carga la imagen. Si la aplicación establece una Política de Seguridad de Contenido, su `img-src` debe permitir el origen de la aplicación local utilizado por esa URL. No se deben habilitar accesos generales a `file:` ni configuraciones de acceso a archivos de WebView no relacionadas.

La función `release(token)` y el proceso de eliminación del propietario eliminan los archivos de snapshot que están bajo su propiedad. Una terminación repentina del proceso puede dejar imágenes temporales hasta que el sistema operativo limpie la caché o la aplicación se desinstale; no se garantiza la eliminación inmediata después de un cierre inesperado. Mantenga este almacenamiento privado y trátelo como datos de aplicación desechables, no persistentes.

## Vistas del SDK vinculadas al documento

Mida el elemento anfitrión del DOM con `measureProjectionFrame(element)`. El marco y la región de recorte se expresan en píxeles CSS del viewport y tienen en cuenta los antecesores con desbordamiento escalados y alineados con los ejes, incluidos los slots y los anfitriones de Shadow DOM. Un renderizador que gestione el desplazamiento nativo puede pasar `scrollOwner` y convertir el resultado al sistema de coordenadas del contenedor. Use `observeProjectionLayout(window, hosts, update)` para observar cambios de atributos, desplazamientos en el documento y los árboles shadow, y cambios de tamaño o posición del viewport. Solo el desplazamiento del DOM envía el evento a `update`. Si es necesario, observe el tamaño de los elementos con `ResizeObserver`. Llame a la función devuelta al liberar los recursos o antes de volver a vincular un conjunto modificado de anfitriones o antecesores.

Si la aplicación define una región de recorte del viewport, pase la misma función a `bindSnapshotVisibleArea(element, visibleArea)` y su resultado actual a `measureProjectionFrame` como `visibleArea`. Engine recorta cada captura en coordenadas del viewport mientras se mueve. Si la función lanza una excepción, la región permanece vacía hasta que una lectura posterior tenga éxito. Libere el vínculo cuando el plugin desconecte el anfitrión.

En Android, `NativeUIPixelFrame.fromCss(rect, density)` valida los componentes del rectángulo recibido por el puente y los redondea a píxeles del dispositivo. Admite regiones de recorte vacías y devuelve null si los valores no son válidos. Para vistas del SDK de tamaño fijo, `NativeUIScrollHosting.place` aplica el mismo recorte que `NativeUIClippedView.place` y conserva tanto los toques en el SDK como los gestos de arrastre en la WebView.

En iOS, conserve una instancia de `NativeUIDocumentObservation(webView:onReplacement:)` al iniciar la primera sesión vinculada al documento. Su closure se ejecuta al inicio del siguiente documento principal de la WebView, incluso si se recarga tras finalizar el proceso WebContent. Libere entonces los recursos del documento anterior y descarte las respuestas pendientes del puente. Capture al propietario de la sesión mediante una referencia débil.

En Android, libere los recursos del SDK en el callback de destrucción del plugin (`handleOnDestroy` en Capacitor). Programe la presentación del SDK con `NativeUIActivityLifecycle.runOnUiThread(activity, unavailable, action)` para comprobar, cuando se ejecute la operación, si la Activity está finalizando o ya se ha destruido. El plugin se encarga de liberar los recursos del SDK y de responder cuando se cancela la operación.
