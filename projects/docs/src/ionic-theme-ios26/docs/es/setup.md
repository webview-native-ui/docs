---
title: "Configurar el tema para iOS 26"
sourceRevision: "5a0170e657821e3a2014ce51612a5dd29e2b6b543f2cb3bfbe401f003a830056"
---

Aplicar el tema iOS 26 a una aplicación existente Ionic 9 Angular, React o Vue. Esta página instala el tema solamente. Native UI startup, un proyecto nativo Capacitor y la configuración Foldable no son necesarios. Mantenga las rutas existentes de la aplicación y los manejadores de eventos.


Los cambios utilizan una aplicación existente con un inicializador Ionic sin argumentos. Se mantiene todo el código de router, proveedor y renderización que no se muestra. Si ya estás pasando opciones de la aplicación, añade el preset antes de esas opciones para que tus override se mantengan. El ejemplo en src/global.css significa que tu hoja de estilo global existente (como el src/global.scss de Angular); edita ese archivo en lugar de crear otro.


La diferencia de la hoja de estilo comienza desde dark.system.css y mantiene el aspecto correspondiente a OS. Si su aplicación ya utiliza un aspecto basado en clases o siempre un aspecto siempre oscuro, mantenga esa política y elija el ajuste preestablecido correspondiente, en lugar de aplicar un cambio en el sistema.

## 1. Instalación

Después de que npm complete su tarea, las dependencias se instalan; los cambios en la hoja de estilo y el inicializador aún están pendientes.

Instale el paquete desde la carpeta de la aplicación:

```sh
npm install @rdlabo/ionic-theme-ios26
```

## 2. Cargar una hoja de estilo

Después de esta diferencia, la hoja de estilo del tema se carga; la configuración de Ionic aún está pendiente.

En la hoja de estilo global, reemplace el tema existente y las importaciones correspondientes de la paleta oscura de Ionic con esta importación después del CSS base de Ionic. El preestado incluye el modo oscuro del sistema y los estilos de compatibilidad del tema. No se necesita configuración Sass.

```diff:src/global.css
@@
 @import '@ionic/core/css/core.css';
 @import '@ionic/core/css/structure.css';
- @import '@ionic/core/css/palettes/dark.system.css';
+ @import '@rdlabo/ionic-theme-ios26/styles/system.css';

 :root { --app-content-width: 72rem; }
```

Para el modo oscuro manual, elige estilos/class.css y mantén el control de la clase ion-palette-dark que ya tienes. Para una aplicación siempre en modo oscuro, elige estilos/always.css. Carga solo una de estas configuraciones predefinidas.

## 3. Configurar Ionic

Aplique solo la diferencia de su framework. Después, se configuran la hoja de estilo y el inicializador; queda la comprobación en el navegador.

Elija un ejemplo de framework. El preset proporciona el modo y las animaciones del tema, incluyendo vistas previas en el navegador. Preserve las opciones de la aplicación existentes añadiéndolas después del spread predefinido. Si la aplicación selecciona deliberadamente modos diferentes según la plataforma, mantenga esa selección y aplique este preset únicamente al modo correspondiente.

### Angular

En src/app/app.config.ts, pasa el preset al proveedor existente de Ionic. El ejemplo muestra el proveedor de Ionic; mantén los demás proveedores ya presentes en el array, incluyendo el router y la configuración HTTP.

```diff:src/app/app.config.ts
@@
 import { ApplicationConfig } from '@angular/core';
 import { provideIonicAngular } from '@ionic/angular';
+ import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';
 import { provideRouter } from '@angular/router';
 import { routes } from './app.routes';

 export const appConfig: ApplicationConfig = {
   providers: [
     provideRouter(routes),
-     provideIonicAngular(),
+     provideIonicAngular({ ...ios26ThemeConfig }),
     provideHttpClient(),
   ],
 };
```

### React

En src/main.tsx, reemplace la llamada setupIonicReact existente con esta llamada antes de que se muestre la raíz de React. Mantén el proceso de renderización de la raíz, el enrutamiento y las importaciones de CSS.

```diff:src/main.tsx
@@
 import { setupIonicReact } from '@ionic/react';
+ import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';
 import { createRoot } from 'react-dom/client';
 import App from './App';
 import './global.css';

- setupIonicReact();
+ setupIonicReact({ ...ios26ThemeConfig });

 createRoot(document.getElementById('root')!).render(<App />);
```

### Vue

En src/main.ts, pasa el preset al registrar IonicVue en la aplicación existente, antes de montarla. El ejemplo muestra dónde se encuentra el registro; mantén el router de la aplicación, otros plugins y la secuencia de montaje existente.

```diff:src/main.ts
@@
 import { createApp } from 'vue';
 import { IonicVue } from '@ionic/vue';
+ import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';
 import App from './App.vue';
 import router from './router';
@@

 const app = createApp(App);
- app.use(IonicVue);
+ app.use(IonicVue, { ...ios26ThemeConfig });
 app.use(router);
 router.isReady().then(() => app.mount('#app'));
```

## 4. Vista previa

Inicie el servidor de desarrollo habitual de la aplicación y abra una página existente con botones Ionic o elementos de lista. Verifique el aspecto de la aplicación en iOS, cambie entre el modo claro y oscuro y navegue entre las páginas existentes. Si se utiliza el modo manual o siempre oscuro, verifique esa política elegida en su lugar. La instalación está completa cuando la página tiene un estilo definido, sus controles y navegación funcionan aún, y la política de aspecto elegida se respeta. No se necesita una construcción nativa ni un dispositivo compatible con Rail para esta verificación.

Para estilos individuales y anulaciones de aplicaciones, utilice [configuración](configuration.md). Para actualizar una integración existente, utilice [migración](migration.md).
