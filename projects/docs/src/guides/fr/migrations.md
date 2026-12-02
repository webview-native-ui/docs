---
title: 'Migrations'
sourceRevision: '25b6aed11adbd3a0cda1cbb866fa26f27e86b1805cc2896e94696e7cfb4325a4'
---

# Migrations

Procédures de mise à niveau par version pour les applications Native UI existantes.

## Passer de Capacitor 8 à 9

Vérifiez les versions installées dans votre application. Si vous restez sur Capacitor 8, conservez la branche 2.x de l’ancien plugin.

```sh
npm ls @capacitor/core @rdlabo/capacitor-native-ui @webview-native-ui/capacitor-plugin
```

## Mettre à niveau les projets natifs

Suivez le [guide de migration vers Capacitor 9](https://capacitorjs.com/docs/updating/9-0) pour chaque plateforme utilisée avant d’installer les préversions.

## Remplacer l’ancien plugin

Utilisez le canal npm next pour le plugin et le thème iOS 27. Suivez la [migration du paquet](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package) pour mettre à jour les dépendances, les imports et les projets natifs liés manuellement.

## Synchroniser et vérifier

Compilez les ressources Web, synchronisez chaque plateforme installée et relancez l’application. Vérifiez que le nouveau plugin apparaît une seule fois dans le journal de synchronisation. Pour moderniser une feuille de style ou un gestionnaire de disposition, consultez la [configuration recommandée](/guides/migration).

```sh
npm run build
npx cap sync
```
