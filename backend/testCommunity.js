const fs = require('fs');
const { getPosts } = require('./controllers/communityController');
const prisma = require('./utils/prisma');

async function test() {
  console.error = (err) => {
    fs.writeFileSync('testResult_trace.json', JSON.stringify({ 
      name: err.name, 
      message: err.message, 
      stack: err.stack 
    }, null, 2));
  };

  const req = {
    query: {},
    user: { userId: 'test' }
  };
  const res = {
    json: () => {},
    status: () => ({ json: () => {} })
  };

  await getPosts(req, res);
}

test()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
