export function createShuffleBag(items) {
  let deck = [];
  let lastItem = null;

  function reshuffle() {
    deck = [...items];
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (deck.length > 1 && deck[0] === lastItem) {
      [deck[0], deck[1]] = [deck[1], deck[0]];
    }
  }

  reshuffle();

  return {
    next() {
      if (deck.length === 0) reshuffle();
      const item = deck.shift();
      lastItem = item;
      return item;
    },
  };
}
