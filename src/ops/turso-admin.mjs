import {createRemoteClient,initializeRemote,RemoteRequestDB,checkRemoteSchema} from '../cloud/turso-db.mjs';
import {createInvite} from '../cloud/turso-store.mjs';
const mode=process.argv[2];if(!['init','invite','health'].includes(mode)||process.argv.length!==3)throw Error('Usage: node ops/turso-admin.mjs init|invite|health');
const client=await createRemoteClient(),db=new RemoteRequestDB(client);try{if(mode==='init'){await initializeRemote(client);await checkRemoteSchema(db);console.log('Storyloom schema initialized.');}else if(mode==='invite'){console.log(JSON.stringify(await createInvite(db)));}else{await checkRemoteSchema(db);console.log('Database schema reachable.');}}finally{await db.close();client.close();}
