// Thêm đường dẫn file vào src để thay bài mẫu bằng nhạc của nhóm.
const tracks = Array.from({ length: 12 }, (_, i) => ({
  title: i ? 'Tên nhạc ' + (i + 1) : 'Tên nhạc',
  artist: 'Tên tác giả',
  duration: 245 - i * 5,
  src: ''
}));

const albumTracks = tracks.slice(1, 11);
['Sau cơn suy', 'Thói hư', 'Sao băng', 'Không vấn đề'].forEach((title, i) => {
  Object.assign(albumTracks[i], { title, artist: 'RHYDER', duration: [193, 188, 182, 182][i] });
});

const $ = selector => document.querySelector(selector);
const audio = $('#audio');
const seek = $('#seek');
const volume = $('#volume');
const state = { index: 0, position: 0, playing: false, repeat: 0, shuffle: false };
const previousTracks = [];
let lastTick = performance.now();
let noticeTimer;

function notify(message) {
  $('#notice').textContent = message;
  $('#notice').hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $('#notice').hidden = true, 2600);
}

function formatTime(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map(n => String(n).padStart(2, '0')).join(':');
}

function label(button, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
}

function updateTime() {
  const duration = tracks[state.index].duration;
  seek.max = duration;
  seek.value = state.position;
  seek.style.setProperty('--progress', 100 * state.position / duration + '%');
  $('#clock').textContent = formatTime(state.position) + ' / ' + formatTime(duration);
  seek.setAttribute('aria-valuetext', $('#clock').textContent);
}

function updatePlayer() {
  const track = tracks[state.index];
  $('#title').textContent = track.title;
  $('#artist').textContent = track.artist;
  $('#play').classList.toggle('paused-icon', state.playing);
  label($('#play'), state.playing ? 'Tạm dừng' : 'Phát');
  updateTime();
  document.dispatchEvent(new Event('trackchange'));
}

function play(active) {
  state.playing = active;
  lastTick = performance.now();
  if (!active) audio.pause();
  else if (tracks[state.index].src) {
    audio.play().catch(error => {
      if (error.name === 'AbortError') return;
      state.playing = false;
      updatePlayer();
      notify('Không phát được tệp này. Hãy thử bài khác.');
    });
  }
  updatePlayer();
}

function selectTrack(index, active = true) {
  audio.pause();
  state.index = index;
  state.position = 0;
  if (tracks[index].src) audio.src = tracks[index].src;
  else audio.removeAttribute('src');
  audio.load();
  play(active);
}

function skip(direction, ended = false) {
  let next = state.index + direction;
  if (ended && state.repeat === 2) next = state.index;
  else if (state.shuffle) {
    if (direction < 0 && previousTracks.length) next = previousTracks.pop();
    else {
      previousTracks.push(state.index);
      next = state.index + 1 + Math.floor(Math.random() * (tracks.length - 1));
    }
  } else if (ended && next === tracks.length && !state.repeat) {
    selectTrack(0, false);
    return;
  }
  selectTrack((next + tracks.length) % tracks.length, state.playing);
}

$('#play').onclick = () => play(!state.playing);
$('#next').onclick = () => skip(1);
$('#prev').onclick = () => skip(-1);
audio.onended = () => skip(1, true);
audio.onloadedmetadata = () => {
  if (!Number.isFinite(audio.duration) || !audio.duration) return;
  tracks[state.index].duration = audio.duration;
  audio.currentTime = Math.min(state.position, audio.duration);
  updatePlayer();
};

seek.oninput = () => {
  state.position = Number(seek.value);
  lastTick = performance.now();
  if (audio.readyState) audio.currentTime = state.position;
  updateTime();
};

// Khi chưa có file, dùng đồng hồ để thử thanh tua mà không tạo âm thanh.
setInterval(() => {
  if (!state.playing) return;
  const now = performance.now();
  if (tracks[state.index].src) state.position = audio.currentTime;
  else {
    state.position += (now - lastTick) / 1000;
    if (state.position >= tracks[state.index].duration) skip(1, true);
  }
  lastTick = now;
  updateTime();
}, 150);

function updateVolume() {
  const silent = audio.muted || !audio.volume;
  volume.value = silent ? 0 : Math.round(audio.volume * 100);
  $('#mute').setAttribute('aria-pressed', silent);
  label($('#mute'), silent ? 'Bật tiếng' : 'Tắt tiếng');
}
audio.volume = .4;
volume.oninput = () => {
  audio.muted = false;
  audio.volume = Number(volume.value) / 100;
  updateVolume();
};
$('#mute').onclick = () => {
  audio.muted = !audio.muted;
  if (!audio.volume) { audio.volume = .4; audio.muted = false; }
  updateVolume();
};

$('#repeat').onclick = () => {
  state.repeat = (state.repeat + 1) % 3;
  const text = ['Tắt lặp lại', 'Lặp danh sách', 'Lặp một bài'][state.repeat];
  $('#repeat').setAttribute('aria-pressed', !!state.repeat);
  $('#repeat').classList.toggle('one', state.repeat === 2);
  label($('#repeat'), text);
  notify(text);
};
$('#shuffle').onclick = () => {
  state.shuffle = !state.shuffle;
  previousTracks.length = 0;
  $('#shuffle').setAttribute('aria-pressed', state.shuffle);
  notify(state.shuffle ? 'Phát ngẫu nhiên' : 'Phát theo thứ tự');
};

function importAudio(files) {
  if (!files.length) return;
  const first = tracks.length;
  for (const file of files) {
    tracks.push({ title: file.name, artist: 'Tệp trên máy', src: URL.createObjectURL(file), duration: 1 });
  }
  selectTrack(first);
}

updateVolume();
updatePlayer();

