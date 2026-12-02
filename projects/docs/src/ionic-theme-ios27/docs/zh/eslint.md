---
title: "使用 ESLint 保持列表结构一致"
sourceRevision: "23fa582b3226ed392d6e63b5f8e036fa8b465b4cbb65170aa55792200a3dbf45"
---

# 使用 ESLint 保持列表结构一致

在列表组出现在屏幕之前捕获它们。在Ionic Angular应用中，`@rdlabo/eslint-plugin-rules`会检查iOS 27所使用的标记。

## 启用列表检查

此配置适用于支持 Ionic Angular 9 并使用了 Angular / Angular ESLint 21–22 的版本。在已经配置了 Angular ESLint 的应用中安装插件 22。

```sh
npm install --save-dev @rdlabo/eslint-plugin-rules@22
```

将插件添加到现有的 `eslint.config.mjs` 文件中的 HTML 配置中（或相应的 CommonJS 配置中）。在 TypeScript 配置中保留 `angular.processInlineTemplates`，以便也能检查内联模板：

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

将这些条目合并到您现有的配置中，以保留其其他检查项。已经使用`rdlabo.configs.recommended`了吗？它包含了这条规则。

## 看看它捕捉到了什么

此模板已被报告：

```html
<ion-list [inset]="true">
  <ion-item>Notifications</ion-item>
</ion-list>
```

将项目分组，并在独立组件中导入 `IonItemGroup`：

```html
<ion-list [inset]="true">
  <ion-item-group>
    <ion-item>Notifications</ion-item>
  </ion-item-group>
</ion-list>
```

该规则会检查所有`ion-list`元素，包括非内嵌列表。它还支持单选框、重新排序和折叠组。该规则会检查Angular模板，但不会检查React或Vue模板。

有关布局示例，请参见[使用 ion-item-group](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/using-ion-item-group)，有关支持的结构和自动修复规则，请参考[规则参考](https://docs.rdlabo.dev/projects/eslint-plugin-rules/docs/rules/require-ion-item-group)。

## 持续监控

在安装依赖项后，在本地以及 CI 环境中运行此程序：

```sh
npx eslint 'src/**/*.{ts,html}' --max-warnings 0
```

如果您的 Angular 项目使用了不同的源目录，请调整路径。请目视检查间距、颜色和过渡效果；此规则会检查列表结构。
