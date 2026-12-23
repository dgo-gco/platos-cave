export function createTimeline() {
  let position = 0;
  let destination = 0;

  return {
    select(stage, instant) {
      destination = stage;
      if (instant) position = destination;
    },
    update(delta) {
      const step = delta / 1.65;
      position += Math.max(-step, Math.min(step, destination - position));
      return position;
    }
  };
}