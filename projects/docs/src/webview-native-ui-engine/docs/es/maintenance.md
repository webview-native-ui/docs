---
title: "Desarrollo y lanzamientos"
sourceRevision: "5a3174b50ea047c18e35195e9d624a4c6dcd96189d08997b0fde00c9401eef63"
---

# Desarrollo y lanzamientos

Utilice esta guía cuando cambie o publique el motor en sí. Un consumidor nativo
Puede construirse sin Node.js, por lo que cualquier cambio en la fuente debe generar nuevamente el entorno de ejecución incluido.
Una versión puede llegar a npm antes de que los artefactos de Maven estén disponibles para descargar, por lo que la publicación
La aceptación y la preparación para la descarga por parte de los consumidores se verifican por separado a continuación.

## Desarrollo

Los puntos de entrada públicos son `src/index.ts` y `src/ionic.ts`, mientras que los contratos compartidos se encuentran en `src/types.ts`. La implementación está agrupada según la responsabilidad:

- `src/native/`: transporte de puente, sesiones nativas, inicio y recursos URLs.
- `src/projection/`: transferencia de imágenes, propiedad de proyección, eventos y estilos.
- `src/dom/`: coordinación de geometría, desplazamiento, visibilidad y superposición.

`npm run build` integra `src/native/bootstrap.ts` en `runtime/native-ui-engine.js`, el entorno de ejecución compartido WebView. Android empaqueta este archivo directamente como un recurso. La construcción también lo copia en `ios/Sources/WebViewNativeUIEngine/Resources`, ya que SwiftPM requiere recursos dentro del directorio de destino. Ambos archivos generados se ignoran durante el desarrollo y se incluyen en las etiquetas de lanzamiento, de modo que los consumidores de SwiftPM no necesiten Node.js. Ejecute `npm run build` antes de construir una consulta de fuente con Xcode. Edite la fuente de TypeScript, no ningún archivo generado; CI verifica la regeneración y verifica el entorno de ejecución incluido en npm y los archivos de Maven.

Los tests siguen la responsabilidad que les corresponde:

- Los pruebas en navegadores en `tests/native`, `tests/projection` y `tests/dom` utilizan su propio puente.
  Contratos de geometría y ciclo de vida de imágenes. La carpeta `tests/cordova/` ejerce a un consumidor real.
- Controla las pruebas en la carpeta `tests/controls`, que incluye funciones propias de descubrimiento de Ionic, selección de fuente/proxy.
  Isolación de páginas y modales, y reenvío de eventos por parte del adaptador. Se mantiene el temporizador genérico del motor.
  Las pruebas de estado de imágenes se realizan en el nivel correspondiente, en lugar de repetirlas a través de los Controles.
- Swift y Android realizan pruebas de adquisición nativa, entrada de SDK original, recorte y
  Desmontaje. Los mocks del navegador no pueden demostrar el dibujo nativo o la entrega mediante toque/long-press.

Una regresión debe fallar debido a una violación del contrato visible para el usuario. Prefiera la salida,
Propiedad de los recursos y entrega de datos a través de un estado privado, contadores exactos de llamadas de retorno
O el valor de retorno de una método void. Los conteos son útiles cuando el contrato promete
Una registración o una entrega de datos. Utilizar opciones de dispositivo nombrado; extender...
Caso existente en el que se puede proteger la misma frontera sin necesidad de otra configuración. Pruebe.
Límites de tiempo del navegador largos con un reloj controlado; mantener la entrada real del SDK
Reconocimiento en pruebas nativas.

Utilice Node.js 24, que coincide con CI. De este repositorio:

```sh
npm ci
npm run build
npm run lint
npx playwright install chromium
npm test
```

Lint combina una estricta verificación de TypeScript, las reglas recomendadas de ESLint/TypeScript y comprobaciones de tipos para Promise para `src`. Los scripts y las pruebas reciben verificación a nivel de sintaxis; Prettier se encarga del formato. `npm run format` aplica el formato únicamente. Los payloads de Bridge y los dobles de prueba pueden utilizar `any` explícito; la validación de los límites de producción sigue siendo necesaria. Un `void` explícito marca el trabajo en segundo plano, pero no maneja promesas rechazadas.

Las comprobaciones nativas se ejecutan en las tareas de CI de la plataforma: `npm run lint:swift` utiliza node-swiftlint con la configuración de Capacitor en macOS (`brew install swiftlint`); `npm run lint:android` ejecuta comprobaciones de formato de Kotlin y Android Lint, donde los avisos se consideran errores (JDK 21 y Android SDK 36). Utilice `npm run format:swift` y `npm run format:kotlin` para aplicar el formato nativo. Kotlin utiliza ktfmt, ya que el complemento Prettier para Kotlin no puede analizar los dispositivos nativos existentes.

Swift CI distribuye el trabajo independiente entre `swift-package`, `ios-integration` y `ios-consumers`; la verificación `swift` existente requiere que ambos grupos tengan éxito. Las pruebas de paquetes cubren vistas nativas deterministas, capturan la propiedad y los contratos de codificación. La navegación/desplazamiento en WKWebView y las presentaciones activas en UIKit se ejecutan en `NativeUIHostedTests` con una UIApplication, junto con el pipeline de imágenes de pantalla real. Las verificaciones de CocoaPod y Cordova se ejecutan en trabajos matriciales paralelos en `ios-consumers`; la puerta `swift` requiere ambos. Ambas selecciones de pruebas nativas ejecutan sus suites asignadas, incluyendo los casos solo de la aplicación. El arranque del simulador se inicia después de la configuración de Node.js y la generación de tiempo de ejecución, para evitar competir con la configuración de dependencias. Cada trabajo se prueba serialmente en el dispositivo seleccionado. El tiempo de preparación del simulador es limitado a dos minutos para el paquete y las suites alojadas, la ejecución de las pruebas a cinco minutos por suite, el trabajo del paquete a doce minutos, y los trabajos de integración y consumo alojados a veinte minutos. Estos últimos trabajos incluyen compilaciones en Xcode y instalación del simulador; su límite de doce minutos anterior podría cancelar compilaciones exitosas antes de que se completara la validación. Las pruebas fallidas conservan sus paquetes `.xcresult`. La opción `-collect-test-diagnostics never` evita la lenta recopilación de diagnósticos después de un fallo, como se documenta en [Apple](https://developer.apple.com/forums/thread/698054); los fallos de pruebas, las aserciones capturadas y el estado de los dispositivos de prueba todavía aparecen en el paquete de resultados. No hay reintentos automáticos que oculten un fallo.

Las exclusiones exactas del paquete se encuentran en `.github/workflows/native-ui-engine.yml`; la selección alojada se encuentra en `ios/Tests/project.yml`, utilizando la selección de pruebas de [XcodeGen](https://github.com/yonaskolb/XcodeGen/blob/master/Docs/ProjectSpec.md#test-target). Al mover una prueba entre entornos, verifique que los conjuntos de pruebas ejecutados permanezcan disjuntos y que su unión contenga todo el conjunto de pruebas. Ejecute la selección alojada localmente con:

```sh
xcodegen generate --spec ios/Tests/project.yml
xcodebuild -project ios/Tests/NativeUIControlsHostedTests.xcodeproj -scheme NativeUIHostedTests -destination 'platform=iOS Simulator,id=<booted simulator UUID>' -parallel-testing-enabled NO test
```

Estas comprobaciones incluyen pruebas nativas y arreglos de Cordova. La documentación de la API de Swift utiliza `///`; las notas de implementación utilizan `//`. Las heurísticas de tamaño/complejidad de Swift no obligan a división de máquinas de estado ni cambios en la API pública; se permiten los force unwraps/casts solo en los arreglos, mientras que las comprobaciones se mantienen en la versión de producción. Swift también se compila y se prueba en un simulador de iOS.

El motor está versiónado de forma independiente de sus consumidores. El orden de publicación es: aceptación de la publicación en Maven → motor npm; los consumidores actualizan por separado. Las publicaciones en npm requieren un flujo de trabajo de publicación en Maven exitoso para la confirmación de la versión. La distribución en Maven Central puede seguir pendiente: los consumidores de Android deben esperar hasta que los POM y AAR correspondientes estén disponibles para descargar, mientras que los consumidores de iOS y Web pueden actualizarse inmediatamente. No se realiza ninguna publicación mediante comandos de compilación o prueba. Las pruebas cubren el DOM simple, la geometría fraccionaria/RTL, los ACKs obsoletos, la propiedad de las imágenes y el seguimiento del desplazamiento en WKWebView nativo; las pruebas realizadas por los consumidores son responsabilidad de Ionic/SDK.

La configuración exclusiva de CI, las órdenes de empaquetado y los resultados de GitHub están definidas en `.github/workflows/`. Las secuencias de comandos conservan la construcción en tiempo de ejecución, la verificación reutilizable de consumidores/paquetes y la lógica de publicación probada (manipulación del estado central y comparación de artefactos npm).

## Publicación con Maven

El flujo de trabajo `Native UI Engine Maven Release` se envía manualmente en la etiqueta de lanzamiento con la versión exacta del paquete del motor. El commit etiquetado debe pasar primero `Native UI Engine` CI. Firma un AAR, archivo fuente, generó la documentación Kotlin API y metadatos Maven, se carga una vez, y se completa cuando Central informa `PUBLISHING` u `PUBLISHED`. La implementación ID y los cambios de estado se registran en el resumen de ejecución. `PUBLISHING` significa validación pasada y publicación aceptada Central; no garantiza que los artefactos ya se puedan descargar. Este flujo de trabajo no espera a la distribución. La liberación npm comprueba que este flujo de trabajo haya tenido éxito para la confirmación exacta de la liberación; no espera a la distribución Maven Central. Las coordenadas existentes nunca se sobrescriben; si se sobrescriben, inspeccione el despliegue registrado en Central antes de tomar más medidas.

Configure los secretos de Acciones del repositorio con `CENTRAL_USERNAME`, `CENTRAL_PASSWORD` (un token de usuario de Central), `MAVEN_SIGNING_KEY` (clave privada en formato ASCII-armored) y `MAVEN_SIGNING_PASSWORD`. La clave pública de firma debe estar disponible para Central. Los secretos de GitHub están restringidos a este repositorio.

Para verificar el empaquetamiento local, ejecute `python3 scripts/native-ui-engine-release/verify.py` con JDK 21, Android SDK 36 y GnuPG. Este script crea una clave desechable, valida firmas y sumas de comprobación, y elimina el archivo ZIP de prueba sin cargarlo. La publicación siempre se realiza a partir de salidas limpias con la clave de firma real. Publique su artefacto Maven antes de la correspondiente publicación en npm, incluyendo los prelanzamientos.

## Configuración de la versión del mantenedor

Publica la misma versión para npm, SwiftPM y Maven; los consumidores fijan la versión correspondiente.
Versiones en estas distribuciones.

La organización npm `webview-native-ui` y el espacio de nombres de Maven Central `io.github.webview-native-ui` están registrados. Se mantiene la publicación confiable en npm para `webview-native-ui/engine`, el flujo de trabajo `release.yml`, y se proporcionan los secretos de Maven mencionados anteriormente en este repositorio. Las credenciales no se copian al mover los archivos fuente.

1. Ejecute **Prepare release** (`prepare-release.yml`) en `main` y seleccione `major`, `minor`, `patch` o `revision`. No es necesario realizar una compilación local, cometer un commit ni etiquetar el código.
2. El flujo de trabajo incrementa la versión utilizando npm, genera y verifica el paquete, y emite una confirmación de versión principal, además de una confirmación o etiqueta de lanzamiento separada que contiene los recursos generados. Se inicia explícitamente la validación del `Native UI Engine` en esa etiqueta y se crea un borrador de lanzamiento en GitHub con notas de lanzamiento generadas.
3. Revisar y editar las notas de lanzamiento. Después de que la validación de etiquetas sea exitosa, enviar `native-ui-engine-release.yml` para esa etiqueta con la versión exacta del paquete.
4. Una vez que la publicación en Maven tenga éxito, publique el borrador de lanzamiento de GitHub. `PUBLISHING` significa que el archivo está listo para ser subido, no para ser descargado; mencione cualquier distribución pendiente de Android en las notas. `release.yml` verifica la etiqueta, la versión del paquete, la etiqueta CI y la aceptación por parte de Maven antes de publicar en npm (`next` para revisiones, `latest` para lanzamientos estables).

Los incrementos de versión siguen las reglas de npm SemVer; `revision` se corresponde con `prerelease`.

| Actual:   | Selección | Siguiente      |
| --------- | --------- | --------- |
| `1.2.3`   | principal     | `2.0.0`   |
| `1.2.3`   | Menor     | `1.3.0`   |
| `1.2.3`   | parche     | `1.2.4`   |
| `1.2.3`   | revisión  | `1.2.4-0` |
| `1.2.4-0` | revisión  | `1.2.4-1` |
| `1.2.4-2` | parche     | `1.2.4`   |
| `1.3.0-2` | Menor     | `1.3.0`   |
| `2.0.0-2` | principal     | `2.0.0`   |

Las confirmaciones de ejecución generadas nunca se registran en el historial principal. La preparación del CI emite el tag principal y el tag de lanzamiento de forma atomica, sin fuerza. La publicación acepta únicamente un hijo marcado del principal que agregue los dos recursos generados y no cambie ningún otro archivo. npm reconstruye y verifica la ejecución antes de la publicación; Maven empaqueta la ejecución desde el mismo tag probado.

Si la preparación falla antes de la implementación, vuelva a realizarla. Si la versión principal y la etiqueta ya se han implementado, no vuelva a realizar la preparación (que requiere otra versión) ni mueva la etiqueta. Ejecute manualmente `Native UI Engine` en la etiqueta existente si la validación no se inició, y cree el borrador de lanzamiento para esa etiqueta si falta. Esto también recupera cualquier fallo que ocurra entre la implementación, la validación y la creación del borrador. Las etiquetas existentes y los artefactos publicados nunca se sobrescriben.

Ninguna orden de compilación o prueba publica un paquete. Las versiones existentes de npm/Maven nunca se sobrescriben.

Para volver a realizar la verificación de lanzamiento de una etiqueta existente, seleccione esa etiqueta como tanto referencia del flujo de trabajo como entrada para `tag`: `gh workflow run release.yml --ref vX.Y.Z -f tag=vX.Y.Z`. Esto utiliza el flujo de trabajo guardado en ese lanzamiento, incluyendo aquellas etiquetas más antiguas que precedieron al diseño de commit exclusivo para lanzamientos. Se verifica el commit original y se omite la publicación de npm únicamente cuando el contenido del paquete existente coincide. Mantenga la etiqueta sin cambios. La herramienta de lanzamiento utiliza npm, incluido en Node.js 24, que coincide con CI.

[Descripción general de la documentación](README.md)

## Artefactos PNG nativos

Los artefactos nativos que se registran permiten a los consumidores construir
Sin Rust ni un NDK. Los cambios en el código de Rust, el encabezado en C o el shim JNI deben
Generar todos los binarios en la misma modificación.

Utilice Rust 1.99.1 (la cadena de herramientas fijada de CI), Xcode en macOS y Android NDK 29. Instale.
Los `aarch64-apple-ios`, `aarch64-apple-ios-sim`, `x86_64-apple-ios` de Rust.
`aarch64-linux-android`, `armv7-linux-androideabi`, `i686-linux-android` y
Seleccionar la opción `x86_64-linux-android`. Luego, ejecutar:

```sh
cargo test --locked --manifest-path native/png/Cargo.toml
cargo clippy --locked --manifest-path native/png/Cargo.toml --all-targets -- -D warnings
python3 scripts/build-native-png.py --ndk "$ANDROID_NDK_HOME"
python3 scripts/verify-native-png.py
npm run build
npm run test:package
```

Commit `native/png`, `native/include`, `native/android`, `native/artifacts`.
`native/licenses` y los recursos de licencias compartidos para iOS juntos.
XCFramework contiene dispositivos arm64 y simuladores arm64/x86_64. El Android
El artefacto incluye versiones para arm64-v8a, armeabi-v7a, x86 y x86_64, con una alineación de 16 KiB en formato ELF.
Y las reglas de consumo que conservan los nombres de las clases/métodos JNI. Las notificaciones de dependencias en Rust y de la biblioteca estándar solo se mantienen en
`ios/Sources/WebViewNativeUIEngine/Resources/NativeUIPngLicenses`, que es SwiftPM
Y se puede distribuir directamente a través de CocoaPods. Android copia ese mismo directorio en su
Recursos generados y archivo de fuentes. `native/licenses` contiene solo
Android NDK advierte. No cometa una segunda copia de las notificaciones compartidas. El manifiesto de hash de fuente/binario rechaza combinaciones obsoletas antes de
Empaquetado. `--platform ios` o `android` puede ayudar en la iteración local; una versión lanzada debe…
Finalice con una compilación completa y la verificación de `all-build.json`.

Las pruebas con Android deben seleccionar explícitamente el emulador deseado cuando se realizan.
Otros dispositivos están conectados:

```sh
ANDROID_SERIAL=emulator-5554 android/gradlew -p android :connectedDebugAndroidTest
```

El test de integración de reutilización de imágenes verifica el movimiento, la invalidación de contenido y la transferencia de datos.
Y la limpieza de los archivos en el simulador de iOS especificado:

```sh
python3 scripts/verify-image-reuse.py --device <booted-simulator-UUID>
```
