const draw = require('../services/drawMatch');

// Only draw due matches. A retry must never settle an account or reroll a winner.
module.exports = async db => {
  const { data } = await db.collection('cricket_matches')
    .where({ status: 'OPEN', drawAt: db.command.lte(Date.now()) })
    .orderBy('drawAt', 'desc').limit(5).get();
  for (const match of data) await draw(db, match._id);
  return { drawn: data.map(m => m._id) };
};
