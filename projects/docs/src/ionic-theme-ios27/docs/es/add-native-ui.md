---
title: "Añadir Native UI"
sourceRevision: "54d521aeb1c1b1bf071a735248e42100c3f0f096e00fb143422a93a46407287e"
---

# Añada Native UI a su tema.

Para una interfaz de usuario nativa para iOS y colores dinámicos para Android, utilice la configuración [WebView Native UI Standard](https://webview-native-ui.com/standard-setup). Esta página añade una interfaz de usuario nativa a un tema iOS existente.

¿Ya está utilizando `@rdlabo/ionic-theme-ios27` en una aplicación Capacitor? Agregue controles nativos para iOS mientras mantiene los estilos de su tema, el contenido web y el enrutamiento. Los controles, navegadores y Android no compatibles conservarán su apariencia web.

Comience con [configuración del tema](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/setup) si aún no ha configurado el tema. Si utiliza un aspecto web diferente, siga la [configuración de tema existente](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars).

Lea [cómo funciona la proyección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui) para saber cómo los controles nativos permanecen conectados a su DOM web y a los manejadores.

## 1. Instale el complemento nativo.

Esta guía asume que se trata de una aplicación Capacitor 9 con un proyecto iOS. Para Cordova, siga la configuración separada [Cordova setup](cordova.md). Los usuarios de temas solo web pueden continuar sin Capacitor; la adición de controles nativos iOS requiere que se configure primero el proyecto nativo. Consulte [Requisitos de UI nativa](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#requirements) para conocer las versiones de Ionic, iOS y Xcode compatibles.

El tema y Native UI están versiónados de forma independiente. Instale la versión Native UI, compatible con la dependencia declarada del tema, e instale Foldable como una dependencia de aplicación separada.

```sh
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

Conserva la hoja de estilo de la [configuración del tema](setup.md), que incluye el diseño de barras verticales. Utiliza Foldable 9.x con Capacitor 9. El descubrimiento de plugins en Capacitor requiere una dependencia directa; la copia instalada únicamente a través del tema no registra el plugin nativo.

## 2. Habilitar controles nativos

Ejecute la operación una vez después de que `ion-app` se haya renderizado. Los controles normales y Vertical Bars están habilitados por defecto. Suscríbase a los cambios en el dispositivo antes de aplicar el diseño inicial.

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

await enableNativeUI();

const updateLayout = async () => {
  setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
};

void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
  .then(updateLayout)
  .catch(console.error);
```

Para Angular, coloque este código de inicio en la llamada a callback `afterNextRender` del shell de la aplicación. En el caso de React o Vue, ejecute ambos después de montar el shell de la aplicación. El tema aplica espaciamientos basados en el dispositivo; Native UI se encarga de la proyección nativa. Un borde nulo restaura el diseño normal.

Mantén `navAnimation: iosTransitionAnimation` del paquete de temas. Este ya coordina los controles nativos durante las transiciones de página y los gestos de regreso; no lo reemplaces. Si utilizas una animación personalizada, sigue las [instrucciones del adaptador de transiciones](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#native-ui-transition-adapter).

La instalación del plugin o la configuración de las animaciones del tema no activa los controles nativos. La aplicación los habilita mediante la llamada de inicio mencionada anteriormente.

## 3. Sincronizar y ejecutar en iOS

En proyectos CocoaPods, primero complete la configuración de [Engine Podfile](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#native-project-setup). SwiftPM resuelve Engine automáticamente. Construya sus recursos web y luego ejecute:

```sh
npx cap sync ios
```

Ejecute la aplicación en un dispositivo iOS compatible o en un simulador. Los controles válidos deben utilizar la presentación nativa y seguir activando sus controladores existentes. Navegue hacia adelante y hacia atrás, luego compruebe la misma aplicación en un navegador para confirmar el comportamiento de reemplazo web. Si todo funciona en el web en dispositivos iOS compatibles, confirme la dependencia directa, la llamada de inicio, la sincronización y la reconstrucción nativa. Consulte [controles compatibles](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#supported-markup) para obtener información sobre el marcado válido y el comportamiento de reemplazo web. Conserva tus estilos de tema para el contenido web y los controles que no se proyectan.

## Actualización de una integración nativa existente

Si ya importó API nativas del paquete de temas anteriormente, siga la [migración de importación nativa](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#2-replace-native-imports) y la [migración del proyecto nativo](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#3-sync-the-native-project). Mantenga las importaciones de temas y hojas de estilo habituales.
