---
title: "Configuración del tema de Cordova"
sourceRevision: "e7aabfaf7b837e6447b5d855aec2e5d20925765b53ffcea082e5cd15fad74f23"
---

Instale el tema independiente en el proyecto web después de completar la configuración de [Cordova](/cordova-native-ui/docs/readme).

```sh
npm install @rdlabo/ionic-theme-ios27
```

## Tema opcional para iOS

Mantén los estilos base de Ionic y utiliza los ajustes preestablecidos que se ajusten a tu política de modo oscuro actual. En cuanto al aspecto del sistema:

```css
@import '@rdlabo/ionic-theme-ios27/styles/system.css';
```

Introduzca `ios27ThemeConfig` en su inicializador Ionic existente para activar las transiciones de página y las animaciones de popover. Consulte los [ejemplos de Angular, React y Vue](setup.md).

Si está utilizando ayudas de JavaScript, impórtelas desde el paquete de temas. En su gestor de paquetes web, asigne el nombre exacto del módulo.

`@webview-native-ui/capacitor-plugin/integration` → `@webview-native-ui/cordova-plugin/integration`

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: [{
      find: /^@rdlabo\/capacitor-native-ui\/integration$/,
      replacement: '@webview-native-ui/cordova-plugin/integration',
    }],
  },
});
```

## Inicie Native UI después de Cordova, y la aplicación estará lista.

Mantenga `<script src="cordova.js"></script>` en su entrada Cordova HTML. Registre el oyente listo para el dispositivo durante el inicio y espere a que su framework monte `ion-app` antes de activar Native UI:

```ts
import { enableNativeUI } from '@webview-native-ui/cordova-plugin';

const deviceReady = new Promise<void>((resolve) => {
  document.addEventListener('deviceready', () => resolve(), { once: true });
});

export async function startNativeUI(appMounted: Promise<void>) {
  await Promise.all([deviceReady, appMounted]);
  return enableNativeUI();
}
```

Proporcione `appMounted` durante el ciclo de vida de montaje de su aplicación, llame a `startNativeUI()` una vez y conserve el handle devuelto. Llame a `await handle.destroy()` cuando la aplicación deje de utilizar Native UI de forma permanente. No cree una nueva ejecución para cada página, ni llame a `window.NativeUI.enableNativeUI()` junto con este inicio basado en npm. Las vistas previas del navegador no emiten Cordova’s `deviceready`; mantenga este camino de inicio para la construcción de Cordova y vea el tema web a través de su navegador normal.

Construye tus recursos web en el directorio `www` de la aplicación Cordova, luego prepara y vuelve a construir la aplicación nativa, por ejemplo:

```sh
cordova prepare ios
cordova build ios
```

Utilice `android` para una construcción de Android una vez que se hayan cumplido los requisitos. No utilice `npx cap sync` para Cordova. En iOS, el adaptador desactiva los ajustes automáticos de inserciones en el contador de desplazamiento; aplique espaciamientos seguros en el CSS de su página, como se describe en la [guía del plugin](https://github.com/webview-native-ui/cordova-plugin#start-native-ui).

## Mover una aplicación de tema existente a esta integración

La versión 0.1.5 y anteriores incluían el tema dentro del plugin. A partir de la versión 0.1.6, reemplaza las importaciones antiguas de la siguiente manera. Fije la versión del tema en 2.2.0 para mantener el aspecto que se ofrecía en la versión 0.1.5.

- `@webview-native-ui/cordova-plugin/theme` → `@rdlabo/ionic-theme-ios27`
- `@webview-native-ui/cordova-plugin/theme/css/*` → `@rdlabo/ionic-theme-ios27/dist/css/*`
