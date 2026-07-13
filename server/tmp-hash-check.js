const bcrypt = require('bcrypt');

(async () => {
  const hashes = [
    '$2b$10$Y5AqM98q3GGAGw/R.OC1iOEgpEF.KQqYTPQfbm/rwgLo3Aq3/pYmK',
    '$2b$10$90aD1Cg6sb4ObzHuEwZVuuYt7lfbnQPkbSWgbW.Bp3fvk1eI8Aw9S',
  ];
  const candidates = ['Admin@123', 'admin@123', 'Admin123', 'Password123!', 'pia2024', 'Pia@123', 'admin', 'password', '123456'];

  for (const candidate of candidates) {
    for (const hash of hashes) {
      const ok = await bcrypt.compare(candidate, hash);
      if (ok) {
        console.log('MATCH', candidate);
        return;
      }
    }
  }

  console.log('NO_MATCH');
})();
