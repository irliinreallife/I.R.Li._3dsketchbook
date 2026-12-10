window.addEventListener('DOMContentLoaded', () => {
  // 1. Reloj en vivo de la barra superior
  function updateClock() {
    const clockEl = document.getElementById('clock');
    if (clockEl) {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString('en-US');
    }
  }
  setInterval(updateClock, 1000);
  updateClock();

  // 2. Sistema de Mosaico Ordenado + Arrastrar sin desacomodar las demás
  let highestZ = 20;
  const items = document.querySelectorAll('.collage-item');

  items.forEach(item => {
    let isDragging = false;
    let hasMoved = false;
    let isDetached = false; // Indica si la foto ya fue despegada de su columna
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;

    item.addEventListener('pointerdown', (e) => {
      // En teléfono desactivamos el arrastre para permitir scroll normal
      if (window.innerWidth <= 768) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      isDragging = true;
      hasMoved = false;

      highestZ++;
      item.style.zIndex = highestZ;

      startX = e.clientX;
      startY = e.clientY;

      const rect = item.getBoundingClientRect();
      const parentRect = item.parentElement.getBoundingClientRect();

      initialLeft = rect.left - parentRect.left;
      initialTop = rect.top - parentRect.top;

      // Guardamos su tamaño actual antes de despegarla de la columna
      item.dataset.fixedWidth = rect.width + 'px';
      item.dataset.fixedHeight = rect.height + 'px';

      item.setPointerCapture(e.pointerId);
    });

    item.addEventListener('pointermove', (e) => {
      if (!isDragging) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        hasMoved = true;

        // Si es la primera vez que se mueve, creamos un espacio fantasma en su lugar
        // para que las otras fotos del mosaico no salten ni se reordenen
        if (!isDetached) {
          isDetached = true;
          const placeholder = document.createElement('div');
          placeholder.style.width = item.dataset.fixedWidth;
          placeholder.style.height = item.dataset.fixedHeight;
          placeholder.style.marginBottom = '18px';
          placeholder.style.breakInside = 'avoid';
          placeholder.style.display = 'inline-block';
          item.parentNode.insertBefore(placeholder, item);

          // Convertimos la foto a flotante libre respetando el !important del CSS
          item.classList.add('is-detached');
          item.style.setProperty('width', item.dataset.fixedWidth, 'important');
        }
      }

      if (hasMoved) {
        item.style.setProperty('left', (initialLeft + dx) + 'px', 'important');
        item.style.setProperty('top', (initialTop + dy) + 'px', 'important');
      }
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;

      if (item.hasPointerCapture(e.pointerId)) {
        item.releasePointerCapture(e.pointerId);
      }

      // Si fue un clic rápido sin arrastrar, abre la tarjeta grande con descripción
      if (!hasMoved) {
        enlargeRender(item);
      }
    };

    item.addEventListener('pointerup', endDrag);
    item.addEventListener('pointercancel', endDrag);

    // En teléfono, tocar abre directo la tarjeta grande
    item.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        enlargeRender(item);
      }
    });
  });
});

//function enlargeRender(element) {
  const img = element.querySelector('img');
  const imgSrc = img ? img.src : '';
  const video = element.querySelector('video');
  const videoSrc = video ? (video.currentSrc || video.src) : '';

  const title = element.getAttribute('data-title') || 'RENDER_3D.PNG';
  const software = element.getAttribute('data-software') || 'Blender 5.2 • Octane Render';
  const desc = element.getAttribute('data-desc') || 'Proyecto 3D modelado y renderizado.';

  const lbImg = document.getElementById('lb-img');
  let lbVideo = document.getElementById('lb-video');

  if (videoSrc) {
    if (!lbVideo) {
      lbVideo = document.createElement('video');
      lbVideo.id = 'lb-video';
      lbVideo.autoplay = true;
      lbVideo.loop = true;
      lbVideo.muted = true;
      lbVideo.playsInline = true;
      lbImg.parentNode.appendChild(lbVideo);
    }
    lbImg.style.display = 'none';
    lbVideo.style.display = 'block';
    lbVideo.src = videoSrc;
    lbVideo.load();
    lbVideo.play();
  } else {
    if (lbVideo) {
      lbVideo.style.display = 'none';
      lbVideo.pause();
    }
    lbImg.style.display = 'block';
    lbImg.src = imgSrc;
  }

  document.getElementById('lb-filename').textContent = `✦ ${title} ✦`;
  document.getElementById('lb-software').textContent = software;
  document.getElementById('lb-description').textContent = desc;

  document.getElementById('lightbox').style.display = 'flex';
}


// 4. Cerrar visor
function closeLightbox(event) {
  if (event.target.id === 'lightbox') {
    forceCloseLightbox();
  }
}

function forceCloseLightbox() {
  document.getElementById('lightbox').style.display = 'none';
}

// 5. Ventanas de Information y Contact
function openInfoModal(type) {
  const modal = document.getElementById('info-modal');
  const title = document.getElementById('info-title');
  const body = document.getElementById('info-body');

  if (type === 'info') {
    title.textContent = '✦ INFORMATION.FBX ✦';
    body.innerHTML = `
      <h3 class="engraved-heading" style="font-size:1.15rem; margin-bottom:6px;">THE ESOTERICAL 3D ARTIST</h3>
      <p class="engraved-script" style="margin-bottom:10px;">‿̩͙⊱༒︎༻♱༺༒︎⊰‿̩͙</p>
      <p>Here you can find more of my 3D art. Sculpting, modeling, renders, lighting, and some descriptions.</p>
    `;
  } else {
    title.textContent = '✦ CONTACT.URL ✦';
    body.innerHTML = `
      <h3 class="engraved-heading" style="font-size:1.15rem; margin-bottom:6px;">COMMISSIONS & WORK</h3>
      <p class="engraved-script" style="margin-bottom:10px;">‿̩͙⊱༒︎༻♱༺༒︎⊰‿̩͙</p>
      <p>I am available to work immediately.</p>
      <p style="margin-top:10px; font-weight:bold;">✧ Gmail: ingridirlandaramirezneri@gmail.com</p>
      <p style="margin-top:10px; font-weight:bold;">✧ LinkedIn: www.linkedin.com/in/ingrid-irlanda-ramírez-neri-</p>
    `;
  }
  modal.style.display = 'flex';
}

function closeInfoModal(event) {
  if (event.target.id === 'info-modal') {
    document.getElementById('info-modal').style.display = 'none';
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    forceCloseLightbox();
    const infoModal = document.getElementById('info-modal');
    if (infoModal) infoModal.style.display = 'none';
  }
});
