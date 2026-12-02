// Catálogo oficial de Dragon Ball Ultra Limit
// Reemplazá las URLs de ejemplo por los enlaces directos (.mp4) de tus videos alojados en GitHub, Cloudinary o Archive.org
const officialVideos = [
  {
    id: 'ep1',
    title: 'Episodio 1: La Grieta en el Cosmos',
    author: 'Dragon Ball Ultra Limit Oficial',
    category: 'episodios',
    description: 'Bills y Whis perciben una anomalía dimensional mientras el multiverso entra en alerta.',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
  },
  {
    id: 'clip-hit',
    title: 'Clip 9:16 — Hit y el Sobresalto del Tiempo',
    author: 'Dragon Ball Ultra Limit Oficial',
    category: 'clips',
    description: 'Secuencia vertical lista para descargar y usar en tus edits.',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
  },
  {
    id: 'clip-ssj3b',
    title: 'Clip 9:16 — Vegeta SSJ3 Blue & Gokú Ultra Instinto',
    author: 'Dragon Ball Ultra Limit Oficial',
    category: 'clips',
    description: 'El despertar del límite máximo frente a la fisura dimensional.',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
  }
];

let communityVideos = JSON.parse(localStorage.getItem('db_ultra_community') || '[]');

const officialGrid = document.getElementById('official-grid');
const communityGrid = document.getElementById('community-grid');
const uploadForm = document.getElementById('upload-form');
const filterButtons = document.querySelectorAll('.filter-btn');

// Modal elementos
const modal = document.getElementById('player-modal');
const modalVideo = document.getElementById('modal-video');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalDownload = document.getElementById('modal-download');
const closeModalBtn = document.getElementById('close-modal');

// Renderizar tarjetas de video
function createVideoCard(video, isCommunity = false) {
  const card = document.createElement('article');
  card.className = 'video-card';

  const safeFilename = `${video.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.mp4`;

  card.innerHTML = `
    <div class="video-thumb">
      <span class="tag-pill">${isCommunity ? 'Comunidad' : video.category}</span>
      <video src="${video.url}" preload="metadata" muted></video>
    </div>
    <div class="card-body">
      <h3>${video.title}</h3>
      <div class="card-meta">Por: ${video.author}</div>
      <p>${video.description || 'Video compartido en Dragon Ball Ultra Limit.'}</p>
      <div class="card-actions">
        <button class="btn btn-secondary play-btn">▶ Ver</button>
        <a href="${video.url}" download="${safeFilename}" target="_blank" rel="noopener" class="btn btn-primary">⬇ Descargar</a>
      </div>
    </div>
  `;

  card.querySelector('.play-btn').addEventListener('click', () => {
    openModal(video, safeFilename);
  });

  return card;
}

function renderOfficial(filter = 'all') {
  officialGrid.innerHTML = '';
  const filtered = filter === 'all'
    ? officialVideos
    : officialVideos.filter(v => v.category === filter);

  filtered.forEach(video => {
    officialGrid.appendChild(createVideoCard(video, false));
  });
}

function renderCommunity() {
  communityGrid.innerHTML = '';
  if (communityVideos.length === 0) {
    communityGrid.innerHTML = '<p style="color:#9aa7c0;">Todavía no subiste videos en esta sesión. ¡Sé el primero arriba!</p>';
    return;
  }
  communityVideos.forEach(video => {
    communityGrid.appendChild(createVideoCard(video, true));
  });
}

// Filtros
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderOfficial(btn.dataset.filter);
  });
});

// Subida interactiva de usuarios
uploadForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = document.getElementById('video-title').value.trim();
  const author = document.getElementById('video-author').value.trim();
  const desc = document.getElementById('video-desc').value.trim();
  const fileInput = document.getElementById('video-file');
  const urlInput = document.getElementById('video-url').value.trim();

  let videoUrl = '';
  let isBlob = false;

  if (fileInput.files && fileInput.files[0]) {
    videoUrl = URL.createObjectURL(fileInput.files[0]);
    isBlob = true;
  } else if (urlInput) {
    videoUrl = urlInput;
  } else {
    alert('Por favor seleccioná un archivo de video o pegá una URL directa (.mp4).');
    return;
  }

  const newVideo = {
    id: 'user-' + Date.now(),
    title,
    author,
    description: desc,
    url: videoUrl,
    isBlob
  };

  communityVideos.unshift(newVideo);

  // Guardamos en localStorage solo los que tienen URL permanente (los blob duran mientras la pestaña esté abierta)
  const persistentVideos = communityVideos.filter(v => !v.isBlob);
  localStorage.setItem('db_ultra_community', JSON.stringify(persistentVideos));

  renderCommunity();
  uploadForm.reset();
  document.getElementById('comunidad').scrollIntoView({ behavior: 'smooth' });
});

// Limpiar aportes locales
document.getElementById('clear-community').addEventListener('click', () => {
  communityVideos = [];
  localStorage.removeItem('db_ultra_community');
  renderCommunity();
});

// Modal reproductor
function openModal(video, filename) {
  modalTitle.textContent = video.title;
  modalDesc.textContent = `${video.author} — ${video.description || ''}`;
  modalVideo.src = video.url;
  modalDownload.href = video.url;
  modalDownload.setAttribute('download', filename);
  modal.classList.remove('hidden');
  modalVideo.play();
}

closeModalBtn.addEventListener('click', () => {
  modalVideo.pause();
  modalVideo.src = '';
  modal.classList.add('hidden');
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeModalBtn.click();
  }
});

// Inicializar
renderOfficial();
renderCommunity();
    
