---
title: "Mantener listas coherentes con ESLint"
sourceRevision: "23fa582b3226ed392d6e63b5f8e036fa8b465b4cbb65170aa55792200a3dbf45"
---

# Mantener listas coherentes con ESLint

Detener los grupos de listas que faltan antes de que lleguen a la pantalla. En las aplicaciones Ionic Angular, `@rdlabo/eslint-plugin-rules` verifica el marcado utilizado por iOS 27.

## Habilitar la comprobación de la lista

Esta configuración se dirige a Ionic Angular 9 con Angular / Angular ESLint 21–22. Instale el plugin 22 en una aplicación que ya tenga Angular ESLint configurado.

```sh
npm install --save-dev @rdlabo/eslint-plugin-rules@22
```

Añada el plugin a la configuración HTML existente en `eslint.config.mjs` (o a la configuración CommonJS equivalente). Mantenga `angular.processInlineTemplates` en la configuración TypeScript, de modo que las plantillas en línea también se verifiquen.

```js
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import rdlabo from '@rdlabo/eslint-plugin-rules';

export default tseslint.config(
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    processor: angular.processInlineTemplates,
  },
  {
    files: ['**/*.html'],
    languageOptions: { parser: angular.templateParser },
    plugins: { '@rdlabo/rules': rdlabo },
    rules: {
      '@rdlabo/rules/require-ion-item-group': 'error',
    },
  },
);
```

Combine estas entradas en su configuración existente para mantener sus otras verificaciones. ¿Ya está utilizando `rdlabo.configs.recommended`? Incluye esta regla.

## Vea qué es lo que captura.

Esta plantilla ha sido reportada como:

```html
<ion-list [inset]="true">
  <ion-item>Notifications</ion-item>
</ion-list>
```

Agrupe los elementos e importe `IonItemGroup` en el componente independiente:

```html
<ion-list [inset]="true">
  <ion-item-group>
    <ion-item>Notifications</ion-item>
  </ion-item-group>
</ion-list>
```

La regla verifica todos los elementos `ion-list`, incluidas las listas no insercas. También son compatibles los grupos de radio, reordenación y acordeón. Verifica las plantillas de Angular; no inspecciona las plantillas de React o Vue.

Consulte [Uso de ion-item-group](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/using-ion-item-group) para ejemplos de diseño y la [referencia de reglas](https://docs.rdlabo.dev/projects/eslint-plugin-rules/docs/rules/require-ion-item-group) para las estructuras compatibles y las correcciones automáticas. Para etiquetas de enlaces, utilice la traducción.

## Manténgalo bajo control.

Ejecute esto localmente y en CI después de instalar las dependencias:

```sh
npx eslint 'src/**/*.{ts,html}' --max-warnings 0
```

Si su proyecto Angular utiliza un directorio de origen diferente, ajuste la ruta. Realice una verificación visual para asegurarse de que haya espaciamiento, colores y transiciones adecuados; esta regla se aplica a la estructura de la lista.
