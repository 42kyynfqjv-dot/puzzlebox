// Test-only host. No oracle, no private state channel, no external binding.
// Closing stdin ends the test process even if the parent stops unexpectedly.
import {app} from '../server.js';
const host = app({origin:'', trust:false, rateLimit:false, maxGames:16,saveDir:process.env.TEST_SAVES||''});
host.listen(0,'127.0.0.1',()=>{
  process.stdout.write(String(host.address().port)+'\n');
  process.stdin.resume().on('end',()=>{
    host.close();
    host.closeAllConnections();
  });
});
