import { createDocsRouter } from './docs-agent-router';
import routes from './generated/markdown-routes.json';

export default createDocsRouter(routes);
