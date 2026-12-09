export function createMusic(onChange) {
  const audio = new Audio(`${import.meta.env.BASE_URL}music/christmas.mp3`);

  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0;

  const targetVolume = 0.5;
  const fadeDuration = 3000;
  let fadeFrame = null;

  function fadeTo(target, duration, callback) {
    cancelAnimationFrame(fadeFrame);

    const startVolume = audio.volume;
    const startTime = performance.now();

    function animate(now) {
      const progress = Math.min((now - startTime) / duration, 1);

      audio.volume = startVolume + (target - startVolume) * progress;

      if (progress < 1) {
        fadeFrame = requestAnimationFrame(animate);
      } else {
        callback?.();
      }
    }

    fadeFrame = requestAnimationFrame(animate);
  }

  let playing = false;

  async function toggleMusic() {
    try {
      if (!playing) {
        cancelAnimationFrame(fadeFrame);
        await audio.play();

        playing = true;
        onChange(true);

        fadeTo(targetVolume, fadeDuration);
      } else {
        playing = false;
        onChange(false);

        fadeTo(0, 800, () => audio.pause());
      }
    } catch (error) {
      console.error(error);
      playing = false;
      onChange(false);
    }
  }

  return {
    toggle: toggleMusic,

    dispose() {
      cancelAnimationFrame(fadeFrame);
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute("src");
      audio.load();
    },
  };
}
