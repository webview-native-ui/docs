---
title: "Controles compartidos para adaptadores nativos"
sourceRevision: "df25f5115089f83ef851866adc2db0f16a2ce21ac4a1eed70cb497b56c35c2ba"
---

# Controles compartidos para adaptadores nativos

El paquete Engine existente también posee la implementación de control utilizada por Capacitor Native UI.
No se requiere ningún paquete de npm adicional ni área de trabajo.

- `@webview-native-ui/engine`: API de proyección genérica; límite de dependencias sin cambios.
- `@webview-native-ui/engine/controls`: controla el tiempo de ejecución y el contrato de transporte.
- `@webview-native-ui/engine/controls/ionic`: Implementación opcional de superposición para Ionic.
- `@webview-native-ui/engine/integration`: el estado compartido de integración para la transición y búsqueda.

Un adaptador crea una instancia de `createNativeUI({ plugin, getPlatform, isAvailable })` y la mantiene.
Durante su vida útil. El plugin implementa la interfaz de transporte `NativeUIPlugin`. El adaptador es propiedad de
Registro de host, despacho de métodos, entrega de escuchadores y ganchos de ciclo de vida; Engine es el responsable de la renderización.
Propiedad del DOM, reconocimiento de la extensión y secuencia de desmontaje. Cordova puede proporcionar lo mismo.
Transporte sin importar Capacitor. El propio plugin Cordova Native UI es un cambio posterior.

SwiftPM expone el producto opcional `WebViewNativeUIControls`, dependiendo del `WebViewNativeUIEngine`.
CocoaPods expone `WebViewNativeUIControls` con la misma dependencia. Android expone la opción.
El artefacto `io.github.webview-native-ui:controls` proviene de `android/controls`; depende de `engine`.
Compose. Los consumidores de motores genéricos mantienen sus dependencias existentes y el SDK mínimo de Android es 23.
Los controles requieren la API 24 de Android. Los adaptadores nativos crean `NativeUIController` y reenvían las solicitudes.
Y eventos. iOS recibe diccionarios JSON y cierres de completación; Android recibe JSONObjects.

El tema Ionic importa la integración de Engine de forma directa. La compatibilidad con Capacitor se expresa a través de la integración.
Reexportar ese módulo. Resolver una sola versión de Engine en la aplicación; no agregar un paquete privado.
Copiar la integración en el tema o adaptador. La entrada `/controls` no carga el código de la ejecución Ionic.
Cargar `/controls/ionic` solo cuando se haya activado las superposiciones de Ionic.

## Orden de verificación y lanzamiento

Ejecute `npm run test:controls` para los tests de control migrados y `npm test` para las pruebas genéricas de proyección.
El esquema `WebViewNativeUIEngine-Package` de SwiftPM cubre tanto los destinos nativos como los de Android.
`:controls:testReleaseUnitTest` cubre el analizador de instantáneas migrado. Transporte Capacitor existente
Y los tests de ciclo de vida alojados permanecen en su repositorio, y el tema conserva el conjunto de pruebas E2E real.

Construir y verificar el Engine primero, incluyendo ambos artefactos Maven firmados en el mismo paquete Central.
Ambos podspecs distribuidos por npm. Lanzar los artefactos nativos del Engine y el paquete de npm con la misma versión.
Antes de actualizar el Capacitor y los archivos de bloqueo del registro de temas. La verificación de candidatos utiliza el npm local.
Archivos en tarball y una ruta temporal de SwiftPM o un repositorio local de Maven; no cometa estas rutas temporales.
