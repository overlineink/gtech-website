import { revalidateTag } from 'next/cache';

/** Tag única para o conteúdo do CMS: qualquer publicação atualiza o site em segundos. */
export const CMS_TAG = 'cms';

export const revalidateCms = () => {
  try { revalidateTag(CMS_TAG, { expire: 0 }); } catch { /* fora de um pedido Next (ex.: seed) */ }
};

export const afterChangeRevalidate = () => { revalidateCms(); };
