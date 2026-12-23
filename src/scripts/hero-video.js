/**
 * Ролик в блоке превью на главной. До запуска видна обложка с кнопкой Play, файл не загружается.
 * Запуск: Play или ссылка «Смотреть превью» [data-hero-video-play] (она же прокручивает к блоку).
 * После окончания возвращается обложка.
 */
export function initHeroVideo(media) {
  const video = media.querySelector('video');
  const button = media.querySelector('.hero__play');

  const showCover = () => {
    media.classList.remove('is-playing');
    video.controls = false;
    video.tabIndex = -1;
  };

  const play = async () => {
    media.classList.add('is-playing');
    video.controls = true;
    video.tabIndex = 0;
    try {
      await video.play();
    } catch (error) {
      // AbortError — зритель сам нажал паузу во время загрузки, это не ошибка
      if (error.name !== 'AbortError') showCover();
    }
  };

  button.addEventListener('click', () => {
    play();
    video.focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-hero-video-play]').forEach((link) => link.addEventListener('click', play));

  video.addEventListener('ended', async () => {
    if (document.fullscreenElement === video) await document.exitFullscreen();
    const hadFocus = document.activeElement === video;
    showCover();
    if (hadFocus) button.focus({ preventScroll: true });
  });
}
