const OWNER_CODE = "Mission02"; // Démonstration uniquement : ce code est visible dans le navigateur.
const DEMO = [
  { id: 1, title: "Lumière rouge, plan séquence", description: "Une capsule de démonstration pour présenter le lecteur et l’esprit éditorial.", url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", duration: 38, views: 1248, tags: "Plan séquence · Studio" },
  { id: 2, title: "Après minuit", description: "Exemple de fiche vidéo avec une description courte et un ton de magazine nocturne.", url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", duration: 52, views: 893, tags: "Nocturne · Original" },
  { id: 3, title: "Collection privée 01", description: "Un exemple de publication ajoutée depuis l’espace propriétaire.", url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", duration: 64, views: 0, tags: "Brouillon" }
];
const $ = selector => document.querySelector(selector);
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
let videos = load("ppc-static-videos", DEMO);
let totalVisits = Number(localStorage.getItem("ppc-static-visits") || 157);
let selected = null;

function save() { localStorage.setItem("ppc-static-videos", JSON.stringify(videos)); localStorage.setItem("ppc-static-visits", String(totalVisits)); }
function duration(seconds) { return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`; }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char])); }

function renderGallery() {
  $("#gallery").innerHTML = videos.filter(video => !video.archived).map(video => `
    <article class="video-card">
      <button class="thumb" data-play="${video.id}" aria-label="Regarder ${escapeHtml(video.title)}"><span class="eyebrow">Original · 18+</span><span class="play">▶</span><span class="duration">${duration(video.duration)}</span></button>
      <div class="card-copy"><div class="eyebrow">${escapeHtml(video.tags || "Sélection")}</div><h3>${escapeHtml(video.title)}</h3><p>${escapeHtml(video.description)}</p><div class="card-footer"><span>${video.views.toLocaleString("fr-FR")} vues</span><button data-play="${video.id}">Regarder →</button></div></div>
    </article>`).join("");
  document.querySelectorAll("[data-play]").forEach(button => button.addEventListener("click", () => openPlayer(Number(button.dataset.play))));
}

function openPlayer(id) {
  selected = videos.find(video => video.id === id); if (!selected) return;
  selected.views += 1; totalVisits += 1; save(); renderGallery();
  $("#player").src = selected.url; $("#playerTitle").textContent = selected.title; $("#playerDescription").textContent = selected.description;
  $("#playerModal").classList.remove("hidden"); $("#playerModal").setAttribute("aria-hidden", "false");
}
function closeModal(id) { const modal = $("#" + id); modal.classList.add("hidden"); modal.setAttribute("aria-hidden", "true"); if (id === "playerModal") { $("#player").pause(); $("#player").removeAttribute("src"); } }
function showOwner() { $("#ownerPanel").classList.remove("hidden"); renderOwner(); }
function renderOwner() {
  const content = $("#ownerContent");
  content.innerHTML = `<div class="owner-stats"><div><span class="eyebrow">Visites</span><b>${totalVisits.toLocaleString("fr-FR")}</b></div><div><span class="eyebrow">Vidéos</span><b>${videos.filter(video => !video.archived).length}</b></div><div><span class="eyebrow">Lectures</span><b>${videos.reduce((sum, video) => sum + video.views, 0).toLocaleString("fr-FR")}</b></div></div><div class="owner-list">${videos.map(video => `<div class="owner-item"><div><b>${escapeHtml(video.title)}</b><br><small>${video.views.toLocaleString("fr-FR")} vues · ${video.archived ? "archivée" : "en ligne"}</small></div><button class="btn danger small" data-archive="${video.id}">Retirer</button></div>`).join("")}</div><h3>Ajouter une vidéo</h3><form id="videoForm"><div class="field"><label for="newTitle">Titre</label><input id="newTitle" required placeholder="Ex. Après minuit"></div><div class="field"><label for="newUrl">URL vidéo publique https://</label><input id="newUrl" type="url" required placeholder="https://…/video.mp4"></div><div class="field"><label for="newDescription">Description</label><textarea id="newDescription" required placeholder="Description courte"></textarea></div><div class="field"><label for="newDuration">Durée en secondes</label><input id="newDuration" type="number" min="0" value="60"></div><button class="btn primary" type="submit">Ajouter la vidéo</button></form><p class="muted">Données enregistrées uniquement dans le navigateur actuel. Cette page statique ne fournit pas de vraie administration serveur.</p>`;
  document.querySelectorAll("[data-archive]").forEach(button => button.addEventListener("click", () => { const video = videos.find(item => item.id === Number(button.dataset.archive)); if (video) video.archived = true; save(); renderGallery(); renderOwner(); }));
  $("#videoForm").addEventListener("submit", event => { event.preventDefault(); videos.unshift({ id: Date.now(), title: $("#newTitle").value, url: $("#newUrl").value, description: $("#newDescription").value, duration: Number($("#newDuration").value || 0), views: 0, tags: "Ajout propriétaire" }); save(); renderGallery(); renderOwner(); alert("Vidéo ajoutée dans ce navigateur."); });
}

$("#acceptAge").addEventListener("click", () => { localStorage.setItem("ppc-age", "yes"); $("#ageGate").classList.add("hidden"); if (!sessionStorage.getItem("ppc-visit")) { totalVisits += 1; sessionStorage.setItem("ppc-visit", "yes"); save(); } });
$("#leaveSite").addEventListener("click", () => { window.location.href = "https://www.google.com"; });
$("#ownerButton").addEventListener("click", () => { const code = window.prompt("Code d’accès propriétaire :"); if (code === OWNER_CODE) showOwner(); else if (code !== null) alert("Code incorrect."); });
$("#closeOwner").addEventListener("click", () => $("#ownerPanel").classList.add("hidden"));
$("#reportVideo").addEventListener("click", () => { if (selected) alert("Signalement enregistré localement pour : " + selected.title); });
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => closeModal(button.dataset.close)));
$("#playerModal").addEventListener("click", event => { if (event.target.id === "playerModal") closeModal("playerModal"); });

if (localStorage.getItem("ppc-age") === "yes") $("#ageGate").classList.add("hidden");
renderGallery();
