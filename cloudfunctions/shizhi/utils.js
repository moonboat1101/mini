const collection = 'shizhi_users';
const today = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const cardLimit = card => card.id.startsWith('2') ? 1 : 7;

function initialState(openid) {
  return {
    _openid: openid, chances: 0, lastDaily: '', lastAd: '', lastShare: '',
    ownedIds: [], wildcards: 0, drawCount: 0, introWildcard: false,
  };
}

function response(openid, state, result = null) {
  const data = {
    _openid: openid, chances: state.chances, lastDaily: state.lastDaily,
    lastAd: state.lastAd, lastShare: state.lastShare || '', ownedIds: state.ownedIds,
    wildcards: state.wildcards, drawCount: state.drawCount,
    introWildcard: Boolean(state.introWildcard),
  };
  return { state: data, result, today: today(), isAdmin: state.isAdmin === true };
}

function updateUser({ db, id, openid }, mutate) {
  return db.runTransaction(async tx => {
    const ref = tx.collection(collection).doc(id);
    let existing;
    try {
      existing = (await ref.get()).data;
    } catch (e) {
      if (e.errCode !== -1 && e.errCode !== -502001 && !/not exist|不存在/i.test(e.errMsg || e.message || '')) throw e;
    }
    const state = existing || initialState(openid);
    const result = mutate(state);
    const value = response(openid, state, result);
    if (existing) await ref.update({ data: value.state });
    else await ref.set({ data: value.state });
    return value;
  });
}

module.exports = { collection, today, cardLimit, initialState, response, updateUser };
