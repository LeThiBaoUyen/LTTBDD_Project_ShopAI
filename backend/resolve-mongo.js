const dns = require('dns').promises;

async function resolveMongoDB() {
  try {
    const records = await dns.resolveSrv(
      '_mongodb._tcp.cluster0.tdowe.mongodb.net',
    );
    console.log('SRV Records:');
    records.forEach((record) => {
      console.log(`${record.name}:${record.port}`);
    });

    // Build connection string
    const hosts = records.map((r) => `${r.name}:${r.port}`).join(',');
    console.log('\nConnection String:');
    console.log(
      `mongodb://shopai_user:Shopai123@${hosts}/shopai?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin&retryWrites=true&w=majority`,
    );
  } catch (error) {
    console.error('Error resolving SRV:', error.message);
    console.log('\nTrying alternative method...');

    // Alternative: use standard host
    console.log('\nUse this connection string instead:');
    console.log(
      'mongodb://shopai_user:Shopai123@ac-xxxxxxx-shard-00-00.tdowe.mongodb.net:27017,ac-xxxxxxx-shard-00-01.tdowe.mongodb.net:27017,ac-xxxxxxx-shard-00-02.tdowe.mongodb.net:27017/shopai?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin',
    );
  }
}

resolveMongoDB();
