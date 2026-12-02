# Free Markdown for documentation

Readers can request Markdown for any published page on the canonical domain. For example:

```sh
curl -i -H 'Accept: text/markdown' https://webview-native-ui.com/ja/components/button
curl -i https://webview-native-ui.com/ja/components/button/index.md
```

Ordinary browser requests receive HTML. HTML responses advertise the Markdown URL in a
`Link` header. Negotiated responses include `Vary: Accept`. Markdown GET responses keep
the origin's Content Signal policy or use Cloudflare's default when the origin omits it.
See [Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/).

After prerendering and indexing, `npm run build:docs` uses Turndown to convert the rendered
main content in every published language. It writes `index.md` alongside each eligible page
and a route list under `workers/generated/`. Redirects and error pages are excluded.
Only the route list is bundled in the agent router. The static documentation Worker owns
both representations and serves them through the router's `DOCS` service binding.

The production workflow deploys the static Worker before the router, using the same build.
The router uses the existing service name `webview-native-ui-docs-agent-router` and covers
`webview-native-ui.com/*`. Markdown access is free and requires no account or API key.
The old hostname continues to use its dedicated redirect Worker.
