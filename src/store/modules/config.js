const defaultState = {
  title: "Meeting",
  subtitle: "Starting soon",
  song: null,
  showPlayer: false
};

const state = () => ({ ...defaultState });

const mutations = {
  restore(state) {
    Object.assign(state, defaultState);
  },
  updateConfig(state, newState) {
    Object.assign(state, newState);
  }
};

export default {
  namespaced: true,
  state,
  mutations
};
