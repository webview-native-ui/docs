---
title: "Inicio de la aplicación y disposición según el dispositivo"
sourceRevision: "e50c0aea133a453d987b3f94707d605d5be993556193101f1c17bdc0a8ac08a9"
---

# Conectar el inicio de la aplicación y el diseño del dispositivo

Inicie Native UI una vez después de que se renderice la app shell. Conecte los informes de diseño de Foldable al tema para mantener el espaciado web sincronizado con el dispositivo.

## Diseño del dispositivo

Después de que `ion-app` se renderiza, suscríbete a `layoutChange`, luego lee el diseño inicial:

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

const updateLayout = async () => {
  setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
};

void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
  .then(updateLayout)
  .catch(console.error);
```

Se utiliza Foldable 9.x. El resolutor devuelve valores como `edge`, `inset` y `toolbarTop` en los píxeles de la ventana CSS. El tema aplica estos valores al diseño web; un borde nulo restaura el diseño normal. Native UI maneja la proyección del control de forma separada.

## Bootstrap en Angular

En `src/main.ts`, se inicia el proceso en Native UI después de que Angular realice el arranque:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

void bootstrapApplication(AppComponent, appConfig)
  .then(() => {
    void enableNativeUI().catch(console.error);
  })
  .catch(console.error);
```

Coloque el código de dispositivo y diseño anteriormente mencionado en la función `afterNextRender` que ya existe en el shell de la aplicación. Mantenga las rutas y controladores de página de Ionic de la aplicación tal como están. No se necesita ningún servicio adicional ni envoltorio de ciclo de vida.

## React, Vue y otros frameworks

Después de que la app shell se renderice, inicie Native UI una vez y conecte el código de dispositivo-arte que se menciona anteriormente.

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

void enableNativeUI().catch(console.error);
```

Utilice la entrada de inicio de la aplicación después de montarla, en lugar de una página ruteada. Las aplicaciones HTML utilizan la entrada `/core` y su propio actualizador de CSS en lugar de `setVerticalBarsLayout`.

## Verificar el comportamiento del dispositivo

En un dispositivo compatible con la función de raíles, cambie la pantalla activa y verifique que el espaciado del contenido web y el origen de la barra de herramientas se actualicen juntos. En dispositivos sin esta función, el diseño normal permanecerá activo. Una vista previa en el navegador verifica el diseño web; la renderización nativa de la función de raíles requiere un dispositivo compatible con iOS y OS.
