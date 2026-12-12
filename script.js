const openScreen = document.getElementById('openScreen');
const openingVideo = document.getElementById('openingVideo');
const backgroundAudio = document.getElementById('backgroundAudio');
const musicToggle = document.getElementById('musicToggle');
const curtain = document.querySelector('.curtain');
const heroImage = document.querySelector('.hero img');
let openingStarted = false;
let openingFinished = false;

openingVideo.loop = false;
openingVideo.preload = 'auto';

const updateMusicToggle = () => {
  const isPlaying = backgroundAudio && !backgroundAudio.paused;
  musicToggle.classList.toggle('paused', !isPlaying);
  musicToggle.setAttribute('aria-pressed', String(Boolean(isPlaying)));
  musicToggle.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
  musicToggle.title = isPlaying ? 'Pause music' : 'Play music';
};

musicToggle.addEventListener('click', () => {
  if (backgroundAudio.paused) {
    backgroundAudio.play().catch((error) => {
      console.error('Unable to play the background audio:', error);
    });
  } else {
    backgroundAudio.pause();
  }
});

backgroundAudio.addEventListener('play', updateMusicToggle);
backgroundAudio.addEventListener('pause', updateMusicToggle);
backgroundAudio.addEventListener('ended', updateMusicToggle);
updateMusicToggle();

const finishOpening = async () => {
  if (openingFinished) {
    return;
  }
  openingFinished = true;
  if (heroImage) {
    try {
      await heroImage.decode();
    } catch (error) {
      console.error('Unable to prepare the hero image for display:', error);
    }
  }

  document.body.classList.remove('no-scroll');
  document.querySelector('.invitation').classList.remove('no-scroll');
  curtain.classList.add('is-fading');
  openScreen.classList.add('is-fading');

  let openingHidden = false;
  let hideOpeningTimeout;
  const hideOpening = () => {
    if (openingHidden) {
      return;
    }
    openingHidden = true;
    window.clearTimeout(hideOpeningTimeout);
    openScreen.hidden = true;
    musicToggle.hidden = false;
    curtain.hidden = true;
    requestAnimationFrame(() => musicToggle.classList.add('is-visible'));
  };

  openScreen.addEventListener('transitionend', (event) => {
    if (event.target === openScreen && event.propertyName === 'opacity') {
      hideOpening();
    }
  }, { once: true });
  hideOpeningTimeout = window.setTimeout(hideOpening, 1000);
};

openingVideo.addEventListener('ended', () => {
  openingVideo.currentTime = Math.max(0, openingVideo.duration - 0.001);
  openingVideo.pause();
  musicToggle.hidden = false;
  requestAnimationFrame(() => musicToggle.classList.add('is-visible'));
});
openingVideo.addEventListener('error', () => {
  console.error('The opening video could not be played.');
  finishOpening();
});

window.addEventListener("load", () => {
  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 50);
});
document.body.classList.add('no-scroll');
openScreen.addEventListener('click', () => {
  if (openingStarted) {
    return;
  }
  openingStarted = true;
  openScreen.disabled = true;
  document.body.classList.remove('no-scroll');
  document.querySelector('.invitation').classList.remove('no-scroll');

  curtain.classList.add('is-fading');
  const openHint = openScreen.querySelector('.open-hint');
  openHint.addEventListener('transitionend', (event) => {
    if (event.target === openHint && event.propertyName === 'opacity') {
      openHint.hidden = true;
    }
  }, { once: true });
  openHint.classList.add('is-fading');
  openingVideo.play().catch((error) => {
    console.error('Unable to play the opening video:', error);
    finishOpening();
  });

  backgroundAudio.currentTime = 0;
  backgroundAudio.volume = 0;
  backgroundAudio.play().then(() => {
    let volume = 0;
    const fadeAudio = window.setInterval(() => {
      volume = Math.min(1, volume + 0.05);
      backgroundAudio.volume = volume;
      if (volume >= 1) {
        window.clearInterval(fadeAudio);
      }
    }, 120);
  }).catch((error) => {
    backgroundAudio.volume = 1;
    console.error('Unable to play the background audio:', error);
  });
});

const countdown = document.getElementById('countdown');

if (countdown) {
  const targetDate = new Date(2027, 0, 20);
  const numberFormat = new Intl.NumberFormat('ar-EG-u-nu-arab', { useGrouping: false });
  const countdownValues = {
    days: countdown.querySelector('[data-countdown="days"]'),
    hours: countdown.querySelector('[data-countdown="hours"]'),
    minutes: countdown.querySelector('[data-countdown="minutes"]'),
    seconds: countdown.querySelector('[data-countdown="seconds"]')
  };

  const updateCountdown = () => {
    const remaining = Math.max(0, targetDate.getTime() - Date.now());
    const seconds = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(seconds / 86400),
      hours: Math.floor((seconds % 86400) / 3600),
      minutes: Math.floor((seconds % 3600) / 60),
      seconds: seconds % 60
    };

    Object.keys(values).forEach((unit) => {
      countdownValues[unit].textContent = numberFormat.format(values[unit]);
    });
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

const dancersSection = document.querySelector('.dancers-section');
const dancerImage = dancersSection && dancersSection.querySelector('.dancer-image');

if (dancersSection && dancerImage && 'IntersectionObserver' in window) {
  dancersSection.classList.add('is-observed');
  const dancerImageSources = [dancerImage.src, dancerImage.dataset.alternateSrc];
  const alternateDancerImage = new Image();
  const imageChangeDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500;
  let currentDancerImage = 0;
  let slideshowInterval;
  let imageChangeTimeout;

  const showNextDancer = () => {
    if (!alternateDancerImage.complete || !alternateDancerImage.naturalWidth) {
      return;
    }

    dancerImage.classList.add('is-changing');
    imageChangeTimeout = window.setTimeout(() => {
      currentDancerImage = (currentDancerImage + 1) % dancerImageSources.length;
      dancerImage.src = dancerImageSources[currentDancerImage];
      dancerImage.classList.remove('is-changing');
      imageChangeTimeout = undefined;
    }, imageChangeDuration);
  };

  const dancersObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        dancersSection.classList.add('is-visible');
        alternateDancerImage.src = dancerImageSources[1];
        if (!slideshowInterval) {
          slideshowInterval = window.setInterval(showNextDancer, 500);
        }
      } else if (slideshowInterval) {
        window.clearInterval(slideshowInterval);
        slideshowInterval = undefined;
        if (imageChangeTimeout) {
          window.clearTimeout(imageChangeTimeout);
          imageChangeTimeout = undefined;
          dancerImage.classList.remove('is-changing');
        }
      }
    });
  }, { threshold: 0.25 });

  dancersObserver.observe(dancersSection);
}
