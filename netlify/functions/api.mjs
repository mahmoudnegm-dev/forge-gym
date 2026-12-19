// Netlify adapter: the same handler, storing records in Netlify Blobs.

import handler from '../../lib/handler.mjs';
import { blobsStore } from '../../lib/stores.mjs';

let storePromise;
const getStore = () => {
  if (!storePromise) storePromise = blobsStore('forge-gym');
  return storePromise;
};

export default async function netlify(req, context) {
  return handler(req, { ...context, store: await getStore() });
}

export const config = { path: '/api/*' };
