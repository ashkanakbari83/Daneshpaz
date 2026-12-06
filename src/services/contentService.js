import * as remote from './apiSource';

/**
 * The only place pages get content from. Set VITE_CONTENT_SOURCE=api (and run
 * `npm run server`) to read from the backend; otherwise bundled demo data is used.
 */
export const isApiMode = import.meta.env.VITE_CONTENT_SOURCE === 'api';

/** The bundled demo data is a separate chunk: the app shell renders first and the content arrives right after. */
const loadSource = () => (isApiMode ? Promise.resolve(remote) : import('./demoSource'));

export const getCatalog = async () => (await loadSource()).getCatalog();
export const getRecipeBundle = async (slug) => (await loadSource()).getRecipeBundle(slug);
export const getHelpIndex = async () => (await loadSource()).getHelpIndex();
export const getHelpArticle = async (slug) => (await loadSource()).getHelpArticle(slug);
export const sendFeedback = async (payload) => (await loadSource()).sendFeedback(payload);
