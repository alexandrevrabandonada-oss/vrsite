const feedEl = document.getElementById('feed');
const loadMoreBtn = document.getElementById('loadMore');
const sentinel = document.getElementById('sentinel');

let cursor = null, loading = false, done = false;

loadPage();
loadMoreBtn.addEventListener('click', () => loadPage(true));

async function loadPage(triggeredByUser=false){
  if (loading || done) return;
  loading = true; loadMoreBtn.disabled = true;

  const url = cursor ? `/api/posts?limit=6?after=${encodeURIComponent(cursor)}` : '/api/posts?limit=6';

  let data;
  try{
    const res = await fetch(url, {headers:{'Accept':'application/json'}});
    if (!res.ok) throw new Error('API falhou');
    data = await res.json();
  }catch(e){
    loadMoreBtn.hidden = false; loadMoreBtn.disabled = false; loading = false; return;
  }

  renderItems(data.items || []);
  cursor = data?.pageInfo?.endCursor || null;
  done   = !data?.pageInfo?.hasNextPage;

  loadMoreBtn.hidden = done;
  loadMoreBtn.disabled = false;
  loading = false;

  if (triggeredByUser) {
    const lastCard = feedEl.querySelector('a.card:last-of-type');
    if (lastCard) lastCard.focus();
  }
}

function renderItems(items){
  const frag = document.createDocumentFragment();
  for (const it of items) {
    const a = document.createElement('a');
    a.href = `/post/${encodeURIComponent(it.id)}`;
    a.className = 'card';
    a.setAttribute('aria-label','Abrir post');

    const fig = document.createElement('figure');
    const img = document.createElement('img');
    img.src = it.thumbnail || it.mediaUrl;
    img.alt = it.accessibilityCaption || (it.caption ? it.caption.slice(0,120) : 'Post do Instagram');
    img.loading = 'lazy'; img.decoding = 'async';
    fig.appendChild(img);

    const cap = document.createElement('figcaption');
    cap.textContent = it.caption ? it.caption.slice(0,80) : '';
    fig.appendChild(cap);

    a.appendChild(fig);
    frag.appendChild(a);
  }
  feedEl.appendChild(frag);
}

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries)=>{
    if (entries.some(e => e.isIntersecting)) loadPage(false);
  }, {rootMargin:'400px'});
  io.observe(sentinel);
} else {
  loadMoreBtn.hidden = false;
}

