import {createRemoteClient} from '../cloud/turso-db.mjs';
import {repairCanonicalMetadata} from '../cloud/catalogue-canonical.mjs';

if (process.env.VERCEL_ENV === 'production') {
  const db = await createRemoteClient();
  try {
    const summary = await repairCanonicalMetadata(db);
    console.log('Reviewed catalogue repair committed', JSON.stringify(summary));
  } finally {db.close();}
}
