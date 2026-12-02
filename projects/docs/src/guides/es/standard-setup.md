---
title: 'Configura una aplicación Ionic'
sourceRevision: 'abb75b024b51885de9ea9799ae3e91d6197d6a019ed8b72dffb9e1f881b561c6'
---

# Configura una aplicación Ionic

Configura una aplicación Ionic + Capacitor con iOS 26 como tema base en iOS, los estilos de iOS 27 en los navegadores compatibles y Material Design 3 en Android. También integrarás los controles nativos de iOS, las Vertical Bars para iPhone Duo y Dynamic Color en Android.

## 1. Instala los paquetes

Usa Node.js 24 o posterior y una [aplicación con Capacitor 9](https://capacitorjs.com/docs/updating/9-0) para iOS 16 o posterior, o Android API 26 o posterior (compileSdk 37). Instala el plugin y el tema de iOS 27 desde `next`. En aplicaciones existentes, sustituye el paquete anterior y actualiza las importaciones. Engine 1.0.11 declara Capacitor 8 como dependencia par. Si usas la resolución estricta de npm, configura primero la [sobrescritura en la aplicación](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package).

```sh
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios26 \
  @rdlabo/ionic-theme-ios27@next @rdlabo/ionic-theme-md3 \
  @erkamyaman/capacitor-foldable@9
```

Se recomienda utilizar Foldable 9.x para la colocación de barras.

## 2. Configurar ambos temas

Los paquetes están instalados. Aplique la diferencia de hoja de estilo, y luego solo la diferencia de inicialización de su framework. Las líneas de contexto pertenecen al archivo existente y permanecen en su lugar; preserve todos los proveedores no mostrados, la configuración del router y las opciones de la aplicación. Al final, los temas y las opciones de Ionic están configurados, pero la inicialización nativa todavía falta.

La diferencia de la hoja de estilo utiliza src/global.css como la hoja de estilo global existente. Si su aplicación utiliza global.scss o otro archivo, aplíquelo allí en lugar de crear otra hoja de estilo. dark.system.css, que fue eliminada, es la paleta de colores inicial; no la sustituya con otra clase o paleta en esta eliminación.

Estos ajustes predeterminados del sistema preservan la política existente de seguir el aspecto claro/oscuro del sistema operativo. La instalación de un tema no introduce un ajuste claro/oscuro controlado por la aplicación. Cambiar a los ajustes predeterminados de clase solo se puede hacer al agregar ese ajuste en la [configuración de apariencia](/guides/appearance). El controlador de inicio mantiene su modo de sistema predeterminado.

<!-- prettier-ignore -->
```diff:src/global.css
@@
 @import '@ionic/core/css/core.css';
 @import '@ionic/core/css/structure.css';
- @import '@ionic/core/css/palettes/dark.system.css';
+ @import '@rdlabo/ionic-theme-ios26/styles/system.css' supports(not (overflow-anchor: auto));
+ @import '@rdlabo/ionic-theme-ios27/styles/system.css' supports(overflow-anchor: auto);
+ @import '@rdlabo/ionic-theme-md3/styles/theme.css';

 :root { --app-content-width: 72rem; }
```

La CSS selecciona iOS 26 por defecto y iOS 27 cuando el navegador soporta `overflow-anchor: auto`. El modo Material Design utiliza MD3. Ambos temas de iOS utilizan el mismo `ios27ThemeConfig`, incluyendo la sincronización de transiciones nativas. Proporcione la preconfiguración de plataforma al inicializador de Ionic que su aplicación ya llama.

Utilice este ejemplo para su framework. Reemplace la inicialización de Ionic existente de la aplicación con este; inicialice Ionic una vez.

### Angular / Ionic 9

En la configuración de la aplicación existente, pasa el preset al proveedor de Ionic. Mantén las demás entradas en el array de proveedores, incluyendo los proveedores de router y HTTP.

<!-- prettier-ignore -->
```diff:src/app/app.config.ts
@@
 import { provideIonicAngular } from '@ionic/angular';
 import { provideRouter } from '@angular/router';
 import { routes } from './app.routes';
+ import { Capacitor } from '@capacitor/core';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';
+ 
+ const ionicConfig = Capacitor.getPlatform() === 'ios' ? ios27ThemeConfig : md3ThemeConfig;

 export const appConfig: ApplicationConfig = {
   providers: [
     provideRouter(routes),
-     provideIonicAngular(),
+     provideIonicAngular(ionicConfig),
     provideHttpClient(),
   ],
 };
```

### React

En el archivo de entrada existente, llama a este método antes del render de la raíz existente. Mantén tu raíz React, rutas y importaciones de CSS.

<!-- prettier-ignore -->
```diff:src/main.tsx
@@
 import { setupIonicReact } from '@ionic/react';
+ import { Capacitor } from '@capacitor/core';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';
 import { createRoot } from 'react-dom/client';
 import App from './App';
 import './global.css';

- setupIonicReact();
+ const ionicConfig = Capacitor.getPlatform() === 'ios' ? ios27ThemeConfig : md3ThemeConfig;
+ 
+ setupIonicReact(ionicConfig);

 createRoot(document.getElementById('root')!).render(<App />);
```

### Vue

En el archivo de entrada existente, pasa el preset al registrar IonicVue, antes de montar la aplicación. Mantén las registraciones del router y de otros plugins entre la creación y la montaje de la aplicación.

<!-- prettier-ignore -->
```diff:src/main.ts
@@
 import { createApp } from 'vue';
 import { IonicVue } from '@ionic/vue';
+ import { Capacitor } from '@capacitor/core';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';
 import App from './App.vue';
 import router from './router';
 import './global.css';

+ const ionicConfig = Capacitor.getPlatform() === 'ios' ? ios27ThemeConfig : md3ThemeConfig;
+ 
 const app = createApp(App);
- app.use(IonicVue);
+ app.use(IonicVue, ionicConfig);
 app.use(router);
 router.isReady().then(() => app.mount('#app'));
```

## 3. Comenzar después de que se renderice la shell de la aplicación.

Los temas están configurados. Cree el nuevo módulo compartido utilizando la diferencia completamente agregada, y luego aplique solo la diferencia de su framework a la raíz de la aplicación existente. Mantenga su plantilla y router. La raíz existente luego llamará a startup después de renderizar; el comportamiento nativo aún no ha sido construido ni verificado.

<!-- prettier-ignore -->
```diff:src/native-ui.ts
+ import { Capacitor } from '@capacitor/core';
+ import { enableNativeUI, getDynamicColorScheme, addDynamicColorListener } from '@webview-native-ui/capacitor-plugin';
+ import { Foldable } from '@erkamyaman/capacitor-foldable';
+ import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
+ import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';
+ import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';
+ 
+ let startup: Promise<void> | undefined;
+ 
+ export function startNativeUI(): Promise<void> {
+   return (startup ??= connectNativeUI());
+ }
+ 
+ async function connectNativeUI(): Promise<void> {
+   await enableDynamicColors({
+     getScheme: getDynamicColorScheme,
+     listen: addDynamicColorListener,
+   });
+ 
+   if (Capacitor.getPlatform() === 'ios') {
+     await enableNativeUI();
+ 
+     const updateLayout = async () => {
+       setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
+     };
+ 
+     void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
+       .then(updateLayout)
+       .catch(console.error);
+   }
+ }
```

### Angular

Aplique este cambio a la componente raíz existente. Las importaciones de plantilla y componente mostradas como contexto permanecen en su lugar, incluyendo tu menú y router existentes.

<!-- prettier-ignore -->
```diff:src/app/app.component.ts
@@
- import { Component } from '@angular/core';
+ import { Component, afterNextRender } from '@angular/core';
 import { IonApp, IonRouterOutlet } from '@ionic/angular';
+ import { startNativeUI } from '../native-ui';

 @Component({
   selector: 'app-root',
   imports: [IonApp, IonRouterOutlet],
   template: '<ion-app><ion-router-outlet /></ion-app>',
 })
- export class AppComponent {}
+ export class AppComponent {
+   constructor() {
+     afterNextRender(() => {
+       void startNativeUI().catch(console.error);
+     });
+   }
+ }
```

### React

Aplique este cambio al componente de aplicación existente. El ExistingRouter representa el router ya renderizado por la aplicación; mantenga ese router y sus rutas.

<!-- prettier-ignore -->
```diff:src/App.tsx
@@
+ import { useEffect } from 'react';
+ import { startNativeUI } from './native-ui';
 import { IonApp } from '@ionic/react';
 import { ExistingRouter } from './router';

 export default function App() {
+   useEffect(() => {
+     void startNativeUI().catch(console.error);
+   }, []);
+ 
   return <IonApp><ExistingRouter /></IonApp>;
 }
```

### Vue

Aplique este cambio al script App.vue existente. Su plantilla actual, router outlet y menu permanecerán sin cambios.

<!-- prettier-ignore -->
```diff:src/App.vue
@@
 <script setup lang="ts">
+ import { onMounted } from 'vue';
 import { IonApp, IonRouterOutlet } from '@ionic/vue';
+ import { startNativeUI } from './native-ui';
+ 
+ onMounted(() => {
+   void startNativeUI().catch(console.error);
+ });
 </script>

 <template>
```

## 4. Construir, sincronizar y ejecutar

El desarrollo de la aplicación está bien configurado. Desde la carpeta de la aplicación, construye los recursos web y ejecuta únicamente las órdenes correspondientes a tu plataforma objetivo. Construye y lanza el proyecto abierto en Xcode o Android Studio. Al final, la aplicación nativa contará con los nuevos recursos web y complementos; la instalación no está permitida hasta el paso 5.

```sh
npm run build
```

### iOS

```sh
npx cap sync ios
npx cap open ios
```

### Android

```sh
npx cap sync android
npx cap open android
```

SwiftPM resuelve el Engine de forma automática. Los proyectos CocoaPods existentes utilizan [Configuración del proyecto nativo](/projects/capacitor-native-ui/docs/configuration#native-project-setup).

## 5. Verifique la integración.

Los controles nativos de iOS requieren iOS 26 o superior y Xcode 26 o superior. Android Dynamic Color requiere Android 12 o superior; los dispositivos más antiguos conservan la paleta de colores predeterminada. La renderización nativa de barras también requiere un [dispositivo y sistema operativo compatibles](/projects/capacitor-native-ui/docs/vertical-bars#native-rendering).

La presentación nativa de los controles Ionic y las actualizaciones de diseño del dispositivo ya están habilitadas durante la configuración. Utilice sus pantallas y controladores existentes para verificarlas a continuación; no es necesario agregar ninguna acción en la barra de herramientas, componentes personalizados ni código para la vista previa del diseño.

### Todos los destinos: comprobaciones de completitud

| Documentación del desarrollador          | Compruebe                                                                                                 | Completar cuando                                                                                                                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Todos los destinos                       | Abrir páginas existentes, navegar y cambiar la apariencia de luz/oscuro.                                  | Las rutas, los manejadores y los controles web legibles aún funcionan.                                                                                                                        |
| iOS                                      | Se ejecuta en iOS 26+ con Xcode 26+ y permite inspeccionar los controles compatibles.                     | El control soportado existente se renderiza de forma nativa; al activarlo, se ejecuta el controlador web original una vez. Los sistemas antiguos mantienen los controladores web utilizables. |
| Android                                  | Abra la aplicación nativa; en Android 12 o superior, cambie la paleta de dispositivos y vuelva a abrirla. | MD3 utiliza los colores del dispositivo cuando están disponibles; los dispositivos no compatibles mantienen una paleta de colores alternativa y controles web.                                |
| Dispositivo con soporte nativo para Rail | Cambie su diseño y restaurelo.                                                                            | Vertical Bars sigue el diseño reportado y vuelve a eliminar el espacio entre los elementos. En otros dispositivos, el diseño normal es el resultado esperado.                                 |
| Navegador                                | Vista previa de los temas y utilizar las acciones existentes.                                             | Trabajamos en la apariencia y el comportamiento de la web; esto no es evidencia de controles nativos, colores de dispositivos o tecnologías Rails.                                            |

### Solo para iOS 26+ / Xcode 26+: agrega inspección temporal.

Si un control de iOS sigue teniendo su aspecto web, utilice la inspección opcional de Safari a continuación.

En iOS 26+ con Xcode 26+, inspeccione la ejecución existente una vez durante la verificación. En src/native-ui.ts, reemplace temporalmente el await enableNativeUI() existente dentro de la rama iOS con estas dos líneas. Esto expone una verificación de solo lectura de ese mismo handle; no se inicia otra ejecución.

<!-- prettier-ignore -->
```diff:src/native-ui.ts (iOS verification)
@@
-     await enableNativeUI();
+     const shell = await enableNativeUI();
+     Object.assign(window, { inspectNativeUI: () => shell.getStatus() });
```

Reconstruye la aplicación de desarrollo y sincroniza iOS utilizando el paso 4. Abre la vista WebView de la aplicación en el Safari Web Inspector. Muestra una página existente con un botón de barra de herramientas o barra de pestañas compatible, y luego ejecuta esto en su consola después de que la página se renderice.

```js
window.inspectNativeUI();
```

Para los controles nativos compatibles, el estado debe ser nativo y la proyección debe ser positiva. Al activar un control, se debe llamar al controlador web original una vez. La proyección es asincrónica: si la proyección inicialmente es 0, deje que la página termine de mostrarse y verifique nuevamente. Un valor persistente de 0 no verifica la renderización nativa. Si el estado permanece en modo web en una versión iOS compatible, inspeccione el motivo y verifique la sincronización/reconstrucción nativa y el soporte del control antes de completar la configuración. Se espera un fallback web en los sistemas no compatibles; asegúrese de que los controles web sigan siendo utilizables. Después de verificar, elimine el gancho temporal y restaure la llamada original a await enableNativeUI().

### Solo para iOS 26+ / Xcode 26+: eliminar la inspección temporal

Solo si se utilizó la inspección supported-iOS anterior, aplique este comando de eliminación. Los usuarios de Android y de iOS anteriores pueden saltar toda esta sección, incluyendo sus comandos, y continuar con el paso a la configuración completa.

<!-- prettier-ignore -->
```diff:src/native-ui.ts (iOS verification)
@@
-     const shell = await enableNativeUI();
-     Object.assign(window, { inspectNativeUI: () => shell.getStatus() });
+     await enableNativeUI();
```

Desde el directorio de la aplicación, ejecute las órdenes de compilación y sincronización a continuación. Detenga la aplicación iOS en ejecución y vuelva a iniciarla. Reabra Safari Web Inspector y evalúe la expresión de la consola; el resultado esperado es “undefined”. Los controles normales y los gestores originales deben seguir funcionando. Esto limpia el enlace de ventana antiguo y lo elimina del código fuente.

```sh
npm run build
npx cap sync ios
```

```js
typeof window.inspectNativeUI;
```

## Configuración completada.

Cuando las plataformas seleccionadas pasan las verificaciones anteriores, la configuración está completa. Elija una tarea opcional para agregar una función: [configuraciones de apariencia](/guides/appearance) o [interfaz nativa personalizada](/guides/extensions).

## Opciones individuales

Para la interfaz nativa sin estos temas, utilice la configuración de [tema existente](/projects/capacitor-native-ui/docs/ionic-vertical-bars) o la configuración HTML ([HTML setup](/projects/capacitor-native-ui/docs/framework-independent)). Consulte [Color dinámico](/projects/capacitor-native-ui/docs/dynamic-colors) para las preferencias de apariencia y el mapeo de colores, [configuración](/projects/capacitor-native-ui/docs/configuration) para las opciones de la interfaz nativa, y [migración](/projects/capacitor-native-ui/docs/migration) para una integración existente.
