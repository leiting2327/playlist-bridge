(() => {
  'use strict';
  const STORE_KEY = 'leyu-playlist-bridge-v1';
  const platforms = [
    { id: 'apple', name: 'Apple Music', badge: '官方歌单 API', badgeClass: 'badge-ready', icon: '♪', color: 'linear-gradient(145deg,#ff7885,#e7475b)', desc: '可创建和修改资料库歌单；需 Apple 开发者令牌与用户授权。', url: 'https://developer.apple.com/documentation/applemusicapi', detail: '<p>Apple 官方 MusicKit / Apple Music API 提供歌单读写能力。写入资料库歌单需要 Music User Token；服务端开发者令牌还要妥善签发。</p><p>目前页面没有 Apple 开发者令牌，也没有安全后端，因此不提供真实连接。不要把私钥放进网页或公开仓库。</p><ul><li>公开文档可确认：能读写歌单元数据。</li><li>当前网页：本地清单导入、匹配和导出。</li><li>未来接入：需要正式授权流程与安全签名服务。</li></ul>' },
    { id: 'spotify', name: 'Spotify', badge: '官方 Web API', badgeClass: 'badge-ready', icon: '≋', color: 'linear-gradient(145deg,#45d18c,#188d59)', desc: '支持 PKCE 授权和歌单写入；要自行注册应用并遵守配额。', url: 'https://developer.spotify.com/documentation/web-api', detail: '<p>Spotify Web API 支持浏览器应用使用 Authorization Code + PKCE，也提供创建歌单和修改曲目的接口。授权必须由用户明确同意。</p><p>真实接入仍需一个已登记的 Spotify 应用与 Client ID；本版本没有把任何用户令牌或密钥写进网页。Spotify 的请求速率和应用配额会限制“一分钟同步”，也不能保证后台运行。</p><ul><li>公开文档可确认：有官方授权与歌单修改 API。</li><li>当前网页：不登录，不请求任何 Spotify 权限。</li><li>以后可优先做：浏览器 PKCE + 用户自行配置 Client ID。</li></ul>' },
    { id: 'netease', name: '网易云音乐', badge: '权限待核实', badgeClass: 'badge-review', icon: '网', color: 'linear-gradient(145deg,#ff6472,#d52f43)', desc: '有官方开发者平台；公开资料未能确认通用个人歌单写入权限。', url: 'https://developer.music.163.com/st/developer/document', detail: '<p>网易云音乐有官方开放平台与文档入口，但公开资料不能证明任意第三方网页都可读取、修改普通用户的个人歌单。权限通常与应用类型、接入审核和授权范围有关。</p><p>本版本不使用非官方逆向接口、Cookie 或账号密码。正式接入前需要平台确认可申请的歌单接口与授权条款。</p>' },
    { id: 'kugou', name: '酷狗音乐', badge: '需平台授权', badgeClass: 'badge-review', icon: '酷', color: 'linear-gradient(145deg,#52b7ff,#2376dd)', desc: '有开放平台，但未确认面向普通网页的个人歌单同步权限。', url: 'https://open.kugou.com/docs', detail: '<p>酷狗开放平台公开信息主要介绍小程序、曲库开放组件及合作接入。暂未确认可让普通静态网页修改用户个人歌单的通用官方接口。</p><p>因此此处只保留平台适配位，不连接非官方服务，也不收集登录凭据。</p>' },
    { id: 'kugou-concept', name: '酷狗概念版', badge: '暂无官方接口', badgeClass: 'badge-none', icon: '概', color: 'linear-gradient(145deg,#6fd6c2,#348f8a)', desc: '没有找到可核验的独立官方歌单 API 或授权说明。', url: 'https://open.kugou.com/', detail: '<p>目前未找到酷狗概念版独立公开的开发者 API 或歌单写入文档。不能把酷狗主应用接口自动当作概念版授权。</p><p>如果官方之后开放面向概念版的接口，再补充独立适配器。</p>' },
    { id: 'qq', name: 'QQ 音乐', badge: '申请制能力', badgeClass: 'badge-review', icon: 'Q', color: 'linear-gradient(145deg,#54cdb8,#248d78)', desc: '有官方开发者平台；个人歌单读写范围需以应用审批为准。', url: 'https://developer.y.qq.com/docs/openapi', detail: '<p>QQ 音乐有官方开发者平台与 API / SDK 能力，但个人歌单的读取和写入范围取决于具体产品、授权及审批。公开入口不能证明所有网页应用都可使用同一套权限。</p><p>本版不使用未公开接口。后续要先确认平台可授予的 API 范围与商业条款。</p>' },
    { id: 'youtube', name: 'YouTube Music', badge: '不是原生歌单 API', badgeClass: 'badge-review', icon: '▶', color: 'linear-gradient(145deg,#ff7575,#da3038)', desc: 'YouTube Data API 可改视频播放列表，不等于同步 YouTube Music 曲库。', url: 'https://developers.google.com/youtube/v3/docs/playlistItems/insert', detail: '<p>YouTube Data API 有播放列表相关接口，添加项目需要 OAuth 授权。但它管理的是 YouTube 视频播放列表，不是 YouTube Music 专用曲库 API。</p><p>歌曲可能对应不同视频、现场版或用户上传内容，不能保证音乐版本和会员播放权限一致。所以列为可研究的扩展项，不承诺完整音乐同步。</p>' },
    { id: 'bodian', name: '波点音乐', badge: '暂无官方接口', badgeClass: 'badge-none', icon: '波', color: 'linear-gradient(145deg,#c08be7,#7954c2)', desc: '没有找到公开官方开发者歌单 API；不接第三方解析服务。', url: 'https://www.taihe.com/', detail: '<p>目前没有找到可核验的波点音乐官方开发者文档，能授权第三方网页读写个人歌单。公开网络上的非官方解析接口不等于平台授权，可能不稳定或违反服务规则，因此本项目不会接入。</p><p>如平台提供正式 API 或合作接入方式，可再评估。</p>' }
  ];
  const byId = Object.fromEntries(platforms.map(p => [p.id, p]));
  const sampleSpotify = [
    { title: '玻璃海岸', artist: 'Luna Harbor', album: '夜行手记' },
    { title: '凌晨航线', artist: 'Northbound', album: '远岸' },
    { title: '留白之间', artist: 'Mira', album: '慢半拍' },
    { title: '晚风电话', artist: 'Juno Park', album: '城市回声' },
    { title: '蓝色信号', artist: 'The East Window', album: '低潮之后' }
  ];
  const sampleNetease = [
    { title: '玻璃海岸', artist: 'Luna Harbor', album: '夜行手记' },
    { title: '凌晨航线', artist: 'Northbound', album: '远岸' },
    { title: '蓝色信号', artist: 'The East Window', album: '低潮之后' }
  ];
  const blankState = () => ({ source: 'spotify', target: 'netease', catalogs: {}, demo: false, auto: false, logs: [], lastCheck: null, lastResult: null });
  function defaultState() { const s = blankState(); s.catalogs.spotify = sampleSpotify; s.catalogs.netease = sampleNetease; s.demo = true; return s; }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...blankState(), ...parsed, catalogs: parsed.catalogs && typeof parsed.catalogs === 'object' ? parsed.catalogs : {}, logs: Array.isArray(parsed.logs) ? parsed.logs : [] };
    } catch (_) { return defaultState(); }
  }
  let state = loadState();
  let autoTimer = null;
  let toastTimer = null;
  const $ = (id) => document.getElementById(id);
  const sourceSelect = $('sourceSelect');
  const targetSelect = $('targetSelect');
  const importPlatform = $('importPlatform');
  const activityList = $('activityList');
  const missingList = $('missingList');
  const toast = $('toast');

  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) document.body.classList.add('is-ios');
  else if (/Android/i.test(ua)) document.body.classList.add('is-android');

  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { showToast('浏览器空间不足，数据没有保存。请先导出清单。'); } }
  function showToast(message) { toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 3000); }
  function escapeCsv(value) { let v = String(value ?? ''); if (/^[=+@\-]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }
  function csvString(rows) { return '\ufeff' + [['title','artist','album','url'], ...rows.map(t => [t.title, t.artist, t.album, t.url || ''])].map(row => row.map(escapeCsv).join(',')).join('\r\n'); }
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function addLog(type, detail) { state.logs.unshift({ type, detail, time: new Date().toISOString() }); state.logs = state.logs.slice(0, 18); save(); renderLogs(); }
  function formatTime(time) { try { return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' }).format(new Date(time)); } catch (_) { return ''; } }
  function makeOptions(select) {
    select.innerHTML = '';
    for (const p of platforms) { const option = document.createElement('option'); option.value = p.id; option.textContent = p.name; select.append(option); }
  }
  function renderPlatformGrid() {
    const grid = $('platformGrid'); grid.innerHTML = '';
    for (const p of platforms) {
      const card = document.createElement('article'); card.className = 'platform-card glass-surface';
      const top = document.createElement('div'); top.className = 'platform-top';
      const icon = document.createElement('span'); icon.className = 'platform-icon'; icon.style.background = p.color; icon.textContent = p.icon;
      const badge = document.createElement('span'); badge.className = `platform-badge ${p.badgeClass}`; badge.textContent = p.badge;
      const name = document.createElement('h3'); name.textContent = p.name;
      const desc = document.createElement('p'); desc.textContent = p.desc;
      const button = document.createElement('button'); button.className = 'platform-action'; button.type = 'button'; button.innerHTML = '<span>接入说明</span><span aria-hidden="true">↗</span>'; button.addEventListener('click', () => openPlatformInfo(p.id));
      top.append(icon, badge); card.append(top, name, desc, button); grid.append(card);
    }
  }
  function renderRoute() {
    sourceSelect.value = byId[state.source] ? state.source : 'spotify';
    targetSelect.value = byId[state.target] ? state.target : 'netease';
    const src = byId[sourceSelect.value], dst = byId[targetSelect.value];
    $('sourceIcon').textContent = src.icon; $('sourceIcon').style.background = src.color;
    $('targetIcon').textContent = dst.icon; $('targetIcon').style.background = dst.color;
    const srcItems = state.catalogs[src.id] || [], dstItems = state.catalogs[dst.id] || [];
    $('sourceCount').textContent = srcItems.length ? `${srcItems.length} 首${state.demo ? ' · 示例清单' : ' · 已导入'}` : '尚未导入清单';
    $('targetCount').textContent = dstItems.length ? `${dstItems.length} 首${state.demo ? ' · 示例清单' : ' · 已导入'}` : '尚未导入清单';
    if (state.demo) $('demoPill').innerHTML = '<span></span>示例数据 · 仅本地';
    else $('demoPill').innerHTML = '<span></span>本地数据 · 不连接平台';
    if (state.lastResult && state.lastResult.source === src.id && state.lastResult.target === dst.id) {
      $('matchSummary').textContent = `已找到 ${state.lastResult.matched} 首相同曲目，${state.lastResult.missing.length} 首待补`;
      $('missingCount').textContent = state.lastResult.missing.length;
      $('matchCountText').textContent = `匹配 ${state.lastResult.matched} / 来源 ${state.lastResult.total} 首`;
      $('exportMissingButton').disabled = false;
      renderMissing(state.lastResult.missing);
    } else {
      $('matchSummary').textContent = srcItems.length && dstItems.length ? '清单已就绪，点击「比对清单」' : '载入清单后即可检查差异';
      $('missingCount').textContent = '—'; $('matchCountText').textContent = '尚未比对'; $('exportMissingButton').disabled = true;
      missingList.innerHTML = '<div class="empty-state">先比对清单，差异会显示在这里。</div>';
    }
    $('autoToggle').setAttribute('aria-checked', state.auto ? 'true' : 'false');
    $('autoStatus').textContent = state.auto ? '每分钟本地检查已开启' : '自动比对已关闭';
    $('rhythmFoot').classList.toggle('active', state.auto);
  }
  function renderMissing(items) {
    missingList.innerHTML = '';
    if (!items.length) { missingList.innerHTML = '<div class="empty-state">两份清单已对齐，暂时没有待补曲目。</div>'; return; }
    for (const [i, item] of items.slice(0, 4).entries()) {
      const row = document.createElement('div'); row.className = 'track-row';
      const index = document.createElement('span'); index.className = 'track-index'; index.textContent = String(i + 1).padStart(2, '0');
      const text = document.createElement('span'); text.className = 'track-title'; text.textContent = item.title;
      const artist = document.createElement('span'); artist.className = 'track-artist'; artist.textContent = item.artist || '艺人未知'; text.append(artist);
      const tag = document.createElement('span'); tag.className = 'track-tag'; tag.textContent = '待补';
      row.append(index, text, tag); missingList.append(row);
    }
    if (items.length > 4) { const more = document.createElement('div'); more.className = 'empty-state'; more.style.minHeight = '24px'; more.textContent = `另有 ${items.length - 4} 首，导出 CSV 查看完整清单。`; missingList.append(more); }
  }
  function renderLogs() {
    activityList.innerHTML = '';
    if (!state.logs.length) { activityList.innerHTML = '<div class="empty-state">目前没有操作记录。比对或导入清单后，会在此设备留下简要记录。</div>'; return; }
    for (const log of state.logs.slice(0, 5)) {
      const row = document.createElement('div'); row.className = 'activity-item';
      const mark = document.createElement('span'); mark.className = 'activity-mark'; mark.textContent = log.type === '比对' ? '↔' : log.type === '导入' ? '↑' : '◷';
      const copy = document.createElement('div'); const title = document.createElement('div'); title.className = 'activity-title'; title.textContent = log.type;
      const detail = document.createElement('div'); detail.className = 'activity-detail'; detail.textContent = log.detail; copy.append(title, detail);
      const time = document.createElement('span'); time.className = 'activity-time'; time.textContent = formatTime(log.time); row.append(mark, copy, time); activityList.append(row);
    }
  }
  function normalize(s) { return String(s || '').normalize('NFKC').toLocaleLowerCase('zh-CN').replace(/[\s\p{P}\p{S}]+/gu, ''); }
  function trackKey(t) { const title = normalize(t.title); const artist = normalize(t.artist); return artist ? `${title}::${artist}` : title; }
  function compare(automatic = false) {
    const srcId = sourceSelect.value, dstId = targetSelect.value;
    const source = state.catalogs[srcId] || [], target = state.catalogs[dstId] || [];
    if (srcId === dstId) { if (!automatic) showToast('来源和目标是同一个平台，请先换一个方向。'); return; }
    if (!source.length || !target.length) { if (!automatic) showToast('请先分别导入来源与目标平台的清单。'); return; }
    const destSet = new Set(target.map(trackKey));
    const missing = source.filter(t => !destSet.has(trackKey(t)));
    const matched = source.length - missing.length;
    state.source = srcId; state.target = dstId;
    state.lastResult = { source: srcId, target: dstId, missing, matched, total: source.length };
    state.lastCheck = new Date().toISOString(); save(); renderRoute();
    $('matchSummary').textContent = `已找到 ${matched} 首相同曲目，${missing.length} 首待补`;
    addLog('比对', `${byId[srcId].name} → ${byId[dstId].name} · ${matched} 首匹配，${missing.length} 首待补${automatic ? '（每分钟本地检查）' : ''}`);
    if (!automatic) showToast(`比对完成：${missing.length} 首待补。没有向平台写入内容。`);
  }
  function openDialog(dialog) { if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', ''); }
  function closeDialog(dialog) { if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open'); }
  function openImport() {
    importPlatform.innerHTML = '';
    platforms.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.name; importPlatform.append(o); });
    importPlatform.value = sourceSelect.value; $('playlistFile').value = ''; $('importHint').textContent = 'CSV 示例：title,artist,album,url'; openDialog($('importDialog'));
  }
  function openPlatformInfo(id) {
    const p = byId[id]; $('infoEyebrow').textContent = 'PLATFORM NOTES'; $('infoTitle').textContent = p.name;
    $('infoBody').innerHTML = p.detail;
    const link = $('officialLink'); link.href = p.url; link.textContent = '查看官方入口 ↗'; openDialog($('infoDialog'));
  }
  function openGeneralInfo() {
    $('infoEyebrow').textContent = 'WHAT WORKS TODAY'; $('infoTitle').textContent = '一个诚实的本地版';
    $('infoBody').innerHTML = '<p><b>现在可用：</b>在浏览器里导入 CSV / JSON，按歌名与艺人名对比，导出待补清单。导入文件与比对记录只保存在当前设备的浏览器。</p><p><b>现在不可用：</b>没有登录音乐平台、读取线上歌单或自动修改线上歌单。平台卡片上的按钮只展示官方接入情况。</p><p><b>每分钟：</b>开启后只在此页面打开时重新比对本地数据；浏览器可能节流后台标签页。这不是平台同步或云端定时任务。</p><p>歌曲版本、翻唱、现场版或艺人名称写法不同，会影响匹配准确度；请导出后自行核对。</p><p><a href="PLATFORM_SUPPORT.md" target="_blank" rel="noopener">查看平台 API 与授权说明 ↗</a></p>';
    $('officialLink').href = 'PLATFORM_SUPPORT.md'; $('officialLink').textContent = '查看接入说明 ↗'; openDialog($('infoDialog'));
  }
  function parseCsv(text) {
    const rows = []; let row = [], cell = '', quoted = false;
    text = text.replace(/^\ufeff/, '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) { if (ch === '"' && text[i+1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch; }
      else if (ch === '"') quoted = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell.length || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
    return rows.filter(r => r.some(c => c.trim() !== ''));
  }
  function pickField(obj, aliases) { const keys = Object.keys(obj); const found = keys.find(k => aliases.includes(k.trim().toLowerCase())); return found ? obj[found] : ''; }
  function normalizeTracks(rows) {
    if (!Array.isArray(rows)) throw new Error('文件里没有找到曲目列表。');
    const tracks = rows.map(row => {
      if (!row || typeof row !== 'object') return null;
      const artists = pickField(row, ['artist','artists','artist name','艺人','歌手','作者']);
      return { title: String(pickField(row, ['title','name','track','track name','song','歌曲名','歌名']) || '').trim(), artist: Array.isArray(artists) ? artists.join(', ') : String(artists || '').trim(), album: String(pickField(row, ['album','album name','专辑']) || '').trim(), url: String(pickField(row, ['url','uri','link','链接']) || '').trim() };
    }).filter(t => t && t.title);
    if (!tracks.length) throw new Error('没有识别到歌曲标题。请用 title,artist,album 作为表头。');
    return tracks.slice(0, 10000);
  }
  async function readFile(file) {
    const text = await file.text();
    if (file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('[') || text.trim().startsWith('{')) {
      const data = JSON.parse(text); const rows = Array.isArray(data) ? data : data.tracks || data.songs || data.items || data.data;
      return normalizeTracks(rows);
    }
    const rows = parseCsv(text); if (rows.length < 2) throw new Error('CSV 里没有歌曲数据。');
    const known = ['title','name','track','track name','song','歌曲名','歌名','artist','artists','歌手','艺人'];
    const firstRow = rows[0].map(h => h.trim().toLowerCase());
    let headers;
    if (firstRow.some(h => known.includes(h))) { headers = firstRow; rows.shift(); }
    else headers = ['title','artist','album','url'].slice(0, rows[0].length);
    return normalizeTracks(rows.map(row => Object.fromEntries(headers.map((h, i) => [h, row[i] || '']))));
  }
  async function importSelectedFile(file) {
    if (!file) return;
    try {
      const items = await readFile(file); const platformId = importPlatform.value;
      state.catalogs[platformId] = items; state.demo = false; state.lastResult = null;
      if (sourceSelect.value === platformId || !(state.catalogs[sourceSelect.value] || []).length) state.source = platformId;
      save(); renderRoute(); closeDialog($('importDialog'));
      addLog('导入', `${byId[platformId].name} · ${items.length} 首已在本地读取`);
      showToast(`导入 ${items.length} 首。清单没有上传到服务器。`);
    } catch (error) { $('importHint').textContent = error.message || '文件无法读取，请检查格式。'; $('importHint').style.color = '#ad645b'; }
  }
  function loadSampleIntoChosen() {
    const id = importPlatform.value; state.catalogs[id] = id === 'netease' ? sampleNetease : sampleSpotify; state.demo = true; state.lastResult = null;
    save(); renderRoute(); closeDialog($('importDialog')); addLog('导入', `${byId[id].name} · 示例清单已载入本地`); showToast('示例清单已载入，仅用于本地体验。');
  }
  function toggleAuto() {
    state.auto = !state.auto; save(); renderRoute();
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (state.auto) { autoTimer = setInterval(() => compare(true), 60000); showToast('已开启每分钟本地比对。保持此页面打开即可。'); }
    else showToast('每分钟本地比对已关闭。');
  }
  function startAutoIfNeeded() { if (state.auto && !autoTimer) autoTimer = setInterval(() => compare(true), 60000); }

  makeOptions(sourceSelect); makeOptions(targetSelect); renderPlatformGrid();
  sourceSelect.value = state.source; targetSelect.value = state.target;
  renderRoute(); renderLogs(); startAutoIfNeeded();
  sourceSelect.addEventListener('change', () => { state.source = sourceSelect.value; state.lastResult = null; save(); renderRoute(); });
  targetSelect.addEventListener('change', () => { state.target = targetSelect.value; state.lastResult = null; save(); renderRoute(); });
  $('compareButton').addEventListener('click', () => compare(false));
  $('swapRoute').addEventListener('click', () => { const tmp = sourceSelect.value; sourceSelect.value = targetSelect.value; targetSelect.value = tmp; state.source = sourceSelect.value; state.target = targetSelect.value; state.lastResult = null; save(); renderRoute(); });
  $('importButton').addEventListener('click', openImport);
  $('playlistFile').addEventListener('change', e => importSelectedFile(e.target.files && e.target.files[0]));
  $('sampleButton').addEventListener('click', loadSampleIntoChosen);
  $('autoToggle').addEventListener('click', toggleAuto);
  $('helpButton').addEventListener('click', openGeneralInfo);
  $('detailsButton').addEventListener('click', openGeneralInfo);
  $('closeInfo').addEventListener('click', () => closeDialog($('infoDialog')));
  $('exportMissingButton').addEventListener('click', () => {
    const result = state.lastResult; if (!result) return;
    download(`leyu-${result.source}-to-${result.target}-missing.csv`, csvString(result.missing), 'text/csv;charset=utf-8');
    addLog('导出', `${result.missing.length} 首待补曲目 CSV 已生成到下载目录`); showToast('CSV 已下载，可手动导入目标平台。');
  });
  $('clearDataButton').addEventListener('click', () => {
    if (!window.confirm('确定清除这台设备浏览器里保存的歌单和本地记录吗？')) return;
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    state = blankState(); save(); renderRoute(); renderLogs(); $('missingList').innerHTML = '<div class="empty-state">先比对清单，差异会显示在这里。</div>'; $('missingCount').textContent = '—'; $('matchCountText').textContent = '尚未比对'; $('exportMissingButton').disabled = true; showToast('本地歌单和操作记录已清除。');
  });
  document.querySelectorAll('[data-nav]').forEach(link => link.addEventListener('click', () => {
    document.querySelectorAll('[data-nav]').forEach(x => x.classList.remove('active')); link.classList.add('active');
  }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.auto && !autoTimer) startAutoIfNeeded(); });
})();
