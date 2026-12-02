---
title: "Primeros pasos"
sourceRevision: "03793c2d9f17f2cb0cb23e31da92b06452f9b5e41ea9255e1664ef84b8b9aa0e"
---

# WebView Native UI Engine

Integra vistas nativas en pantallas web mediante un plugin de Capacitor o Cordova. Comienza [registrando una vista nativa y su contenedor web](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/initialization).

## Web UI. Native UI. Una experiencia.

Un componente nativo debería parecer parte del área de pantalla que lo rodea. Por ejemplo:

- **Desplácese juntos.** El anuncio nativo se mueve junto con el contenido web circundante, a medida que el lector despliega el feed.
- **Unir capas.** Aparece una alerta en la pantalla que indica que los controles de navegación nativos están activos. Cierre esta alerta, y esos controles estarán listos para la interacción nativa de nuevo.

El desplazamiento y las ventanas superpuestas son ejemplos de un objetivo más amplio: permitir que Web UI y Native UI coexistan a lo largo de todo el ciclo de vida de la pantalla.

![Vista conceptual de una superposición web sobre una superficie nativa y el contenido de WebView](docs/assets/hero.png)

_Vista conceptual de la presentación de superposición. El Motor proyecta el aspecto nativo en el nivel web; no reordena la vista nativa real dentro del DOM._

https://github.com/user-attachments/assets/2768f014-7325-49c7-b848-25052756c36d

Controles nativos debajo de una alerta web, seguidos por un anuncio nativo que se desplaza junto con el contenido web. Grabado en el Simulador de iOS.

## Construido para desarrolladores de plugins

WebView Native UI Engine es una biblioteca destinada a **desarrolladores de Capacitor y Cordova plugins**. Puede integrarse en un plugin para incorporar componentes nativos en pantallas web, sin que cada aplicación tenga que desarrollar su propia coordinación entre los diferentes niveles de renderización.

Una vista nativa por encima de una WebView no participa automáticamente en el desplazamiento del DOM, el recorte o el orden de apilamiento. Un modal web no puede simplemente cubrirla con un `z-index` más alto. El Motor coordina la presentación a través de esa frontera, por lo que puede concentrarse en los controles y las capacidades nativas que su plugin proporciona.

Úselo para barras de herramientas, barras de pestañas, controles y vistas del SDK que se pueden capturar. Mantenga su API de complementos y lógica de negocio existentes; las aplicaciones obtienen estas capacidades a través de los complementos que utilizan.

## Cómo funciona

El plugin proporciona una vista nativa y un contenedor DOM que define su posición en el diseño web. El Engine coordina la medición del DOM, soporta el seguimiento nativo del desplazamiento y realiza la transferencia entre la presentación nativa y la web.

Cuando la capa web necesita presentar la información de forma nativa, el motor muestra una imagen preparada del componente nativo en ese contenedor. Cuando la presentación nativa puede continuar, el motor coordina la colocación y la restauración de la vista interactiva.

La imagen es una proyección visual temporal, no un segundo control interactivo. No realiza clics ni reproduce videos en vivo. Las limitaciones de elegibilidad y renderización de la plataforma todavía aplican, incluyendo las diferencias en los destellos de Liquid Glass. Cuando no está disponible una imagen adecuada, la integración utiliza su configuración de respaldo web. Consulte [conceptos y limitaciones](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/concepts) y [soporte de plataforma](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/reference/platforms) antes de elegir un componente.

En iOS 26 y versiones superiores, existe una solución experimental que utiliza una **API privada de Apple**, activada por defecto para la captura de Liquid Glass. Consulte los riesgos y [desactive esta función si es necesario](docs/experimental/glass-capture.md) antes de adoptar esta versión.

## Comienza a construir

El motor es compatible con **iOS y Android**. Ionic y Angular son opcionales. Comienza con una vista nativa y su contenedor DOM, luego conecta las notificaciones del ciclo de vida que tu interfaz de usuario necesita. Las guías de integración cubren el inicio en tiempo de ejecución y el soporte del framework opcional.

| Comience aquí.                                                                                                                  | ¿Por qué?                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [Inicialización básica](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/initialization) | Regístrese de una vista nativa y su contenedor DOM con la configuración mínima requerida.         |
| [Guía de configuración del plugin Capacitor](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/capacitor)    | Conecte el Motor a un plugin Capacitor existente.                                   |
| [Guía de plugins Cordova](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/cordova)        | Utilice el mismo ciclo de vida a través de los ganchos nativos de Cordova.                                |
| [Documentación](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/overview)                              | Encuentre los ajustes opcionales, el renderizador APIs y la referencia relacionada con el problema que necesita resolver. |

Utilice versiones de la motor correspondientes en las dependencias de npm y las dependencias nativas, y mantenga los archivos de bloqueo de dependencias para construcciones reproducibles. La ubicación en Android requiere una versión superior a la API 23, y las instantáneas compuestas están disponibles a partir de la API 26+.

## Integración Ionic opcional

En las aplicaciones Ionic que utilizan un plugin habilitado para Engine, el punto de entrada `@webview-native-ui/engine/ionic` conecta los eventos del ciclo de vida de la superposición de Ionic con la proyección nativa:

```ts
import { enableSupportIonicOverlays } from '@webview-native-ui/engine/ionic';

enableSupportIonicOverlays();
```

Llámelo una vez durante el inicio de la aplicación, a menos que su plugin lo haya activado ya. Las aplicaciones que lo importan directamente necesitan `@webview-native-ui/engine` como dependencia directa. Esta integración del framework compartido coordina la cobertura entre los plugins; cada plugin conserva el control de su propia API de presentación. Consulte [Soporte para superposiciones de Ionic](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/configuration/ionic-overlays) para información sobre la configuración, las superposiciones compatibles y las ayudas para el renderizador.

## Colaborar

Para el desarrollo, verificación y publicación de repositorios, consulte [Desarrollo y lanzamientos](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/maintenance).

## Licencia

[MIT](LICENSE). El uso comercial, la modificación y la redistribución están permitidos, siempre y cuando se cumplan los requisitos de notificación y atribución establecidos en la licencia. La licencia del Motor no modifica las licencias de las aplicaciones o complementos que dependen de él.

Para los límites de tiempo de ejecución de control compartido y adaptadores opcionales, consulte [controles compartidos](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/controls).
