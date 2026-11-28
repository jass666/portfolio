let projects = [];
let resumeData = {};
const TABS = ['projects', 'overview', 'experience', 'resume'];

function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  TABS.forEach(t => document.getElementById('tab-' + t).classList.toggle('hidden', t !== tab));
}

function authHeaders() {
  const user = netlifyIdentity.currentUser();
  return user ? { Authorization: 'Bearer ' + user.token.access_token } : {};
}

async function loadAll() {
  const [pRes, rRes] = await Promise.all([
    fetch('/.netlify/functions/projects', { headers: authHeaders() }),
    fetch('/.netlify/functions/resume', { headers: authHeaders() })
  ]);
  projects = pRes.ok ? await pRes.json() : [];
  renderProjects();
  const resume = rRes.ok ? await rRes.text() : '{}';
  resumeData = JSON.parse(resume);
  if (!Array.isArray(resumeData.experience)) resumeData.experience = [];
  syncResumeTextarea();
  renderOverview();
  renderExperience();
}

function syncResumeTextarea() {
  document.getElementById('resume-json').value = JSON.stringify(resumeData, null, 2);
}

function renderProjects() {
  const el = document.getElementById('project-cards');
  el.innerHTML = projects.map((p, i) => `
    <div class="card">
      <div class="card-row"><span>Project ${i + 1}</span>
        <button class="btn-danger" onclick="removeProject(${i})">Remove</button>
      </div>
      <label>Badge (e.g. "Open source", "Dealership site")</label>
      <input value="${escAttr(p.note)}" oninput="projects[${i}].note=this.value">
      <label>Name</label>
      <input value="${escAttr(p.name)}" oninput="projects[${i}].name=this.value">
      <label>Description</label>
      <input value="${escAttr(p.desc)}" oninput="projects[${i}].desc=this.value">
      <label>Domain (display text)</label>
      <input value="${escAttr(p.domain)}" oninput="projects[${i}].domain=this.value">
      <label>URL</label>
      <input value="${escAttr(p.url)}" oninput="projects[${i}].url=this.value">
    </div>
  `).join('');
}

function renderOverview() {
  const el = document.getElementById('resume-overview');
  const c = resumeData.contact || {};
  const list = (items, key, label) => `
    <label>${label} (one per line)</label>
    <textarea rows="${Math.max(4, Math.min(12, (items || []).length + 2))}" oninput="updateList('${key}', this.value)">${escText((items || []).join('\n'))}</textarea>`;
  el.innerHTML = `
    <div class="card">
      <div class="card-row"><span>Identity and contact</span></div>
      <label>Name</label><input value="${escAttr(resumeData.name)}" oninput="resumeData.name=this.value">
      <label>Professional title</label><input value="${escAttr(resumeData.title)}" oninput="resumeData.title=this.value">
      <label>Tagline</label><input value="${escAttr(resumeData.tagline)}" oninput="resumeData.tagline=this.value">
      <label>Location</label><input value="${escAttr(c.location)}" oninput="resumeData.contact.location=this.value">
      <label>Remote status</label><input value="${escAttr(c.remote)}" oninput="resumeData.contact.remote=this.value">
      <label>Email</label><input value="${escAttr(c.email)}" oninput="resumeData.contact.email=this.value">
      <label>LinkedIn</label><input value="${escAttr(c.linkedin)}" oninput="resumeData.contact.linkedin=this.value">
      <label>Phone</label><input value="${escAttr(c.phone)}" oninput="resumeData.contact.phone=this.value">
      <label>Executive summary</label><textarea rows="8" oninput="resumeData.executiveSummary=this.value">${escText(resumeData.executiveSummary)}</textarea>
    </div>
    <div class="card">
      <div class="card-row"><span>Highlights and expertise</span></div>
      ${list(resumeData.impactSnapshot, 'impactSnapshot', 'Impact snapshot')}
      ${list(resumeData.coreExpertise, 'coreExpertise', 'Core expertise')}
      ${list(resumeData.education, 'education', 'Education and certifications')}
    </div>
    <div class="card">
      <div class="card-row"><span>Technology stack</span></div>
      <div id="tech-stack-cards">${(resumeData.techStack || []).map((item, i) => `
        <div class="nested-card">
          <label>Category</label><input value="${escAttr(item.label)}" oninput="resumeData.techStack[${i}].label=this.value">
          <label>Tools</label><textarea rows="3" oninput="resumeData.techStack[${i}].value=this.value">${escText(item.value)}</textarea>
        </div>`).join('')}</div>
    </div>
    <div class="card">
      <div class="card-row"><span>Infrastructure case studies</span></div>
      ${(resumeData.infrastructure || []).map((item, i) => `
        <div class="nested-card">
          <label>Title</label><input value="${escAttr(item.title)}" oninput="resumeData.infrastructure[${i}].title=this.value">
          <label>Problem</label><textarea rows="3" oninput="resumeData.infrastructure[${i}].problem=this.value">${escText(item.problem)}</textarea>
          <label>Built</label><textarea rows="3" oninput="resumeData.infrastructure[${i}].built=this.value">${escText(item.built)}</textarea>
          <label>Result</label><textarea rows="3" oninput="resumeData.infrastructure[${i}].result=this.value">${escText(item.result)}</textarea>
        </div>`).join('')}
    </div>`;
}

function updateList(key, text) {
  resumeData[key] = text.split('\n').map(s => s.trim()).filter(Boolean);
}

function addProject() {
  projects.push({ note: '', name: '', desc: '', domain: '', url: 'https://' });
  renderProjects();
}

function removeProject(i) {
  projects.splice(i, 1);
  renderProjects();
}

function renderExperience() {
  const el = document.getElementById('experience-cards');
  el.innerHTML = resumeData.experience.map((e, i) => `
    <div class="card">
      <div class="card-row"><span>Role ${i + 1}</span>
        <button class="btn-danger" onclick="removeExperience(${i})">Remove</button>
      </div>
      <label>Title</label>
      <input value="${escAttr(e.title)}" oninput="resumeData.experience[${i}].title=this.value">
      <label>Organization</label>
      <input value="${escAttr(e.org)}" oninput="resumeData.experience[${i}].org=this.value">
      <label>Dates (e.g. "Mar 2026 – Present")</label>
      <input value="${escAttr(e.dates)}" oninput="resumeData.experience[${i}].dates=this.value">
      <label>Intro (optional, one-line summary)</label>
      <input value="${escAttr(e.intro)}" oninput="resumeData.experience[${i}].intro=this.value || null">
      <label>Bullets (one per line)</label>
      <textarea rows="6" oninput="updateExperienceBullets(${i}, this.value)">${escAttr((e.bullets || []).join('\n'))}</textarea>
    </div>
  `).join('');
}

function updateExperienceBullets(i, text) {
  resumeData.experience[i].bullets = text.split('\n').map(s => s.trim()).filter(Boolean);
}

function addExperience() {
  resumeData.experience.push({ title: '', org: '', dates: '', intro: null, bullets: [] });
  renderExperience();
}

function removeExperience(i) {
  resumeData.experience.splice(i, 1);
  renderExperience();
}

function escAttr(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function escText(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function saveProjects() {
  const status = document.getElementById('status');
  status.textContent = 'Saving…'; status.className = '';
  try {
    const res = await fetch('/.netlify/functions/projects', {
      method: 'PUT',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(projects)
    });
    if (!res.ok) throw new Error(await res.text());
    status.textContent = 'Saved — live in ~30–60s after Netlify rebuilds.'; status.className = 'ok';
  } catch (e) {
    status.textContent = 'Error: ' + e.message; status.className = 'err';
  }
}

async function saveResume() {
  const status = document.getElementById('status-resume');
  status.textContent = 'Saving…'; status.className = '';
  try {
    const parsed = JSON.parse(document.getElementById('resume-json').value);
    const res = await fetch('/.netlify/functions/resume', {
      method: 'PUT',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed)
    });
    if (!res.ok) throw new Error(await res.text());
    resumeData = parsed;
    if (!Array.isArray(resumeData.experience)) resumeData.experience = [];
    if (!resumeData.contact) resumeData.contact = {};
    renderOverview();
    renderExperience();
    status.textContent = 'Saved — live in ~30–60s after Netlify rebuilds.'; status.className = 'ok';
  } catch (e) {
    status.textContent = 'Error: ' + e.message; status.className = 'err';
  }
}

async function saveOverview() {
  const status = document.getElementById('status-overview');
  status.textContent = 'Saving…'; status.className = '';
  try {
    const res = await fetch('/.netlify/functions/resume', {
      method: 'PUT',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(resumeData)
    });
    if (!res.ok) throw new Error(await res.text());
    syncResumeTextarea();
    status.textContent = 'Saved — live in ~30–60s after Netlify rebuilds.'; status.className = 'ok';
  } catch (e) {
    status.textContent = 'Error: ' + e.message; status.className = 'err';
  }
}

async function saveExperience() {
  const status = document.getElementById('status-experience');
  status.textContent = 'Saving…'; status.className = '';
  try {
    const res = await fetch('/.netlify/functions/resume', {
      method: 'PUT',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(resumeData)
    });
    if (!res.ok) throw new Error(await res.text());
    syncResumeTextarea();
    status.textContent = 'Saved — live in ~30–60s after Netlify rebuilds.'; status.className = 'ok';
  } catch (e) {
    status.textContent = 'Error: ' + e.message; status.className = 'err';
  }
}

window.netlifyIdentity && init();
document.addEventListener('DOMContentLoaded', init);
function init() {
  if (!window.netlifyIdentity) { setTimeout(init, 200); return; }
  netlifyIdentity.on('init', user => { if (user) showApp(user); });
  netlifyIdentity.on('login', user => { showApp(user); netlifyIdentity.close(); });
  netlifyIdentity.on('logout', () => location.reload());
  netlifyIdentity.init();
}

function showApp(user) {
  document.getElementById('gate').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('who').innerHTML =
    user.email + ' — <button class="btn-ghost" onclick="netlifyIdentity.logout()">Log out</button>';
  loadAll();
}
