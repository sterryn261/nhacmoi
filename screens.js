// Chỉ thay nội dung main khi đổi địa chỉ #..., giữ nguyên audio và thanh điều khiển.
const main = $('main');
const search = $('input[type=search]');
const cover = '<div class="cover"><img src="assets/home/cover.png" alt=""></div>';
const groups = {
  recent: 'Đã nghe gần đây', suggestions: 'Đề xuất cho bạn', mood: 'Theo tâm trạng',
  new: 'Mới ra mắt', trending: 'Đang thịnh hành', saved: 'Album đã lưu',
  playlists: 'Danh sách phát của bạn', artists: 'Tác giả đã theo dõi'
};
const tabs = {
  artist: 'Trang Chủ', albums: 'Album', singles: 'Đĩa đơn và Đĩa mở rộng',
  collections: 'Tuyển tập', collaborations: 'Bản hợp tác'
};
const pages = {
  home: ['recent', 'suggestions', 'mood'],
  discover: ['new', 'trending', 'mood'],
  library: ['playlists', 'artists', 'saved']
};
const playlists = ['Bài hát đã thích', 'nhạc đen', 'nhạc vàng'];
const liked = new Set([2]);
const saved = new Set();
let route = 'home';
let returnTo = 'home';

function escapeText(value) {
  const span = document.createElement('span');
  span.textContent = value;
  return span.innerHTML;
}

function drawLists() {
  $('#lists').innerHTML = playlists.map((name, i) =>
    `<li><a href="#list-${i}">${escapeText(name)}</a></li>`).join('');
}
$('#add').onclick = () => {
  const name = prompt('Tên danh sách phát')?.trim();
  if (!name) return;
  playlists.push(name);
  drawLists();
  location.hash = 'list-' + (playlists.length - 1);
};

function cards(group, count = 7) {
  const artist = group === 'artists';
  const single = group === 'singles';
  const target = artist ? 'artist' : group === 'playlists' ? 'playlist' : 'album';
  const title = single ? 'Tên đĩa' : artist ? 'Daft Punk' : 'Tác phẩm / Album';
  const caption = single ? 'Năm phát hành · Thể loại đĩa' : 'Tác giả';
  return `<div class="albums ${artist ? 'round' : ''} ${count > 7 ? 'grid' : ''}">
    ${Array.from({length: count}, () => `<article>
      <a href="#${target}">${cover}<h3>${title}</h3></a>
      <p><a href="#artist">${caption}</a></p>
    </article>`).join('')}
  </div>`;
}

function shelf(group) {
  const heading = group === 'mood' ? groups[group] :
    `<a href="#${group}">${groups[group]}<img src="assets/home/arrow.svg" alt=""></a>`;
  return `<section><h2>${heading}</h2>${cards(group)}</section>`;
}

function songs(items, type = '') {
  return items.map((song, n) => {
    const i = tracks.indexOf(song);
    const queue = type === 'queue';
    return `<div class="song">
      <button data-track="${i}">
        ${queue || type === 'result' ? cover : n + 1 + '.'}
        <span><strong>${escapeText(song.title)}</strong><small>${escapeText(song.artist)}</small></span>
        ${type === 'playlist' ? '<small>Tên album</small>' : ''}
        ${queue ? '' : '<small>' + formatTime(song.duration) + '</small>'}
      </button>
      ${queue ? `<button data-up="${i}" title="Đưa lên đầu hàng đợi" aria-label="Đưa lên đầu">≡</button>` :
        `<button data-like="${i}" aria-label="Yêu thích" aria-pressed="${liked.has(i)}">${liked.has(i) ? '♥' : '♡'}</button>`}
    </div>`;
  }).join('') || '<p>Chưa có bài hát.</p>';
}

function detail() {
  const album = route === 'album';
  const list = Number(route.split('-')[1]);
  const name = album ? 'TRAP' : playlists[list] || 'nhạc đỏ';
  const items = list === 0 ? tracks.filter((_, i) => liked.has(i)) : albumTracks;
  const total = items.reduce((sum, song) => sum + song.duration, 0);
  return `<div class="hero">${cover}<div>
    ${album ? 'Album' : 'Playlist'}<h1>${escapeText(name)}</h1>
    <small><a href="#artist">${album ? 'RHYDER · 2025' : 'sai đẹp chiêu'}</a>
    · ${items.length} bài hát · ${formatTime(total)}</small>
  </div></div>
  ${items.length ? `<div class="actions">
    <button data-track="${tracks.indexOf(items[0])}" aria-label="Phát">▶</button>
    <button id="mix" aria-label="Phát ngẫu nhiên"><img src="assets/home/shuffle.png" alt=""></button>
    <button id="save" aria-label="Lưu" aria-pressed="${saved.has(route)}">${saved.has(route) ? '♥' : '♡'}</button>
    <button id="more" aria-label="Danh sách chờ">•••</button>
  </div>` : ''}
  <div class="table-head">#　 Tiêu đề ${album ? '' : '　　 Album'} <span>◷</span></div>
  ${songs(items, album ? '' : 'playlist')}`;
}

function artistPage() {
  const links = Object.entries(tabs).map(([id, name]) =>
    `<a href="#${id}" class="${id === route ? 'active' : ''}">${name}</a>`).join('');
  return `<div class="hero profile">${cover}<div><h1>Daft Punk</h1>
    <p>20.795.080 người nghe hàng tháng</p></div></div>
    <div class="tabs">${links}</div>
    ${route === 'artist' ? '<strong>Đã nghe gần đây</strong>' + songs(albumTracks) : cards(route, 14)}`;
}

function results() {
  const query = search.value.trim().toLowerCase();
  const matches = tracks.filter(t => (t.title + ' ' + t.artist).toLowerCase().includes(query));
  const artist = 'daft punk'.includes(query) ? 'Daft Punk' : matches[0]?.artist;
  if (!artist && !'trap'.includes(query)) return '<h2>Không tìm thấy kết quả</h2>';
  if (!artist) return '<h2>TRAP</h2>' + cards('album');
  return `<div class="results"><div><h2>Kết quả hàng đầu</h2>
    <a class="top-result round" href="#artist">${cover}<h2>${escapeText(artist)}</h2>Tác giả</a></div>
    <div><h2>Bài hát</h2>${songs((matches.length ? matches : tracks).slice(0, 4), 'result')}</div></div>
    <h2>Top bài hát của ${escapeText(artist)}</h2>${cards('album')}`;
}

function playerPage() {
  const current = tracks[state.index];
  return `<div class="now">${cover}<h2>${escapeText(current.title)}</h2>
      <p>${escapeText(current.artist)}</p></div>
    <div class="queue"><strong>Danh sách chờ</strong>
      <label class="import">+ Chọn nhạc từ máy<input type="file" accept="audio/*" multiple hidden></label>
      ${songs(tracks, 'queue')}
    </div>`;
}

function highlight() {
  document.querySelectorAll('.song [data-track]').forEach(button => {
    button.classList.toggle('active', Number(button.dataset.track) === state.index);
  });
}

function render() {
  route = location.hash.slice(1) || 'home';
  const expanded = route === 'player';
  if (!expanded) returnTo = route;
  document.body.classList.toggle('expanded', expanded);
  label($('#expand'), expanded ? 'Thu nhỏ' : 'Mở trình phát');
  $('#menu').checked = false;
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#' + route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  main.className = '';
  if (expanded) main.innerHTML = playerPage();
  else if (Object.hasOwn(pages, route)) main.innerHTML = pages[route].map(shelf).join('');
  else if (Object.hasOwn(groups, route)) main.innerHTML = '<h2>' + groups[route] + '</h2>' + cards(route, 14);
  else if (Object.hasOwn(tabs, route)) main.innerHTML = artistPage();
  else if (route === 'search') main.innerHTML = results();
  else if (['album', 'playlist'].includes(route) || /^list-\d+$/.test(route)) {
    main.className = 'detail';
    main.innerHTML = detail();
  } else main.innerHTML = '<a href="#home">Về trang chủ</a>';
  main.scrollTop = 0;
  highlight();
}

main.onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { track, like, up } = button.dataset;
  if (track !== undefined) selectTrack(Number(track));
  if (like !== undefined) {
    const i = Number(like);
    if (liked.has(i)) liked.delete(i);
    else liked.add(i);
    button.textContent = liked.has(i) ? '♥' : '♡';
    button.setAttribute('aria-pressed', liked.has(i));
    if (route === 'list-0') render();
  }
  if (up !== undefined) {
    const current = tracks[state.index];
    const favorites = tracks.filter((_, i) => liked.has(i));
    tracks.unshift(...tracks.splice(Number(up), 1));
    state.index = tracks.indexOf(current);
    previousTracks.length = 0;
    liked.clear();
    favorites.forEach(item => liked.add(tracks.indexOf(item)));
    render();
  }
  if (button.id === 'mix') {
    if (!state.shuffle) $('#shuffle').click();
    const rows = main.querySelectorAll('.song [data-track]');
    rows[Math.floor(Math.random() * rows.length)].click();
  }
  if (button.id === 'save') {
    if (saved.has(route)) saved.delete(route);
    else saved.add(route);
    button.setAttribute('aria-pressed', saved.has(route));
    button.textContent = saved.has(route) ? '♥' : '♡';
  }
  if (button.id === 'more') location.hash = 'player';
};

main.onchange = event => {
  if (event.target.type === 'file') importAudio(event.target.files);
};
$('#expand').onclick = () => location.hash = route === 'player' ? returnTo : 'player';
search.onkeydown = event => {
  if (event.key === 'Enter') {
    if (route === 'search') render();
    else location.hash = 'search';
  }
};
document.addEventListener('trackchange', () => {
  if (route === 'player') {
    const scroll = $('.queue').scrollTop;
    main.innerHTML = playerPage();
    $('.queue').scrollTop = scroll;
  }
  highlight();
});
window.addEventListener('hashchange', render);
drawLists();
render();

