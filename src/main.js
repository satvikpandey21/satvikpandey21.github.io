import './style.css';
import { contacts, architecture, skills, projectNames, systemDescriptions, renderCase, escapeHTML } from './data.js';
import { icon, hydrateIcons } from './icons.js';

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* Preferences still work in this tab. */ } },
};
let motionPreference = storage.get('sp-motion') !== 'off';
let toastTimer;
function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 4500);
}
function syncSettings() {
  const motion = motionPreference && !reducedMotion.matches;
  root.dataset.motion = motion ? 'on' : 'off';
  const theme = root.dataset.theme;
  const themeButton = document.querySelector('#theme-toggle');
  themeButton.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#090c10' : '#f3f5f7';
  document.querySelectorAll('[data-toggle-motion]').forEach(button => {
    button.innerHTML = `${icon(motion ? 'pause' : 'play')}<span class="motion-label">Motion ${motion ? 'on' : 'off'}</span>`;
    button.setAttribute('aria-pressed', String(!motion));
    button.setAttribute('aria-label', motion ? 'Disable animations' : 'Enable animations');
  });
  window.dispatchEvent(new CustomEvent('sp:settings', { detail: { theme, motion } }));
}
function toggleTheme() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  storage.set('sp-theme', root.dataset.theme);
  syncSettings();
}
function toggleMotion() {
  if (reducedMotion.matches) {
    toast('Animations are off to respect your device’s reduced-motion setting.');
    return;
  }
  motionPreference = !motionPreference;
  storage.set('sp-motion', motionPreference ? 'on' : 'off');
  syncSettings();
}
reducedMotion.addEventListener('change', syncSettings);
document.querySelector('#theme-toggle').addEventListener('click', toggleTheme);
document.querySelectorAll('[data-toggle-motion]').forEach(el => el.addEventListener('click', toggleMotion));

// Content lives in one data module; native details keep case studies keyboard accessible.
document.querySelectorAll('[data-case]').forEach(el => { el.innerHTML = renderCase(el.dataset.case); });
const architectureFlow = document.querySelector('#architecture-flow');
architectureFlow.innerHTML = architecture.map((node, i) => `<button class="architecture-node" aria-pressed="${i === 0}" data-architecture="${i}" style="--step:${i}">${icon(node.icon)}<strong>${escapeHTML(node.name)}</strong><small>${escapeHTML(node.detail)}</small><i class="flow-particle" aria-hidden="true"></i></button>`).join('');
document.querySelector('#architecture-description').textContent = architecture[0].description;
architectureFlow.addEventListener('click', event => {
  const button = event.target.closest('[data-architecture]');
  if (!button) return;
  architectureFlow.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
  document.querySelector('#architecture-description').textContent = architecture[Number(button.dataset.architecture)].description;
});
document.querySelectorAll('[data-system]').forEach(button => button.addEventListener('click', () => {
  const component = button.dataset.system;
  document.querySelectorAll('[data-system]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
  document.querySelector('#system-description').textContent = systemDescriptions[component];
  window.dispatchEvent(new CustomEvent('sp:component', { detail: component }));
}));

const skillCategories = document.querySelector('#skill-categories');
const skillPanel = document.querySelector('#skill-panel');
skillCategories.innerHTML = skills.map((category, i) => `<button class="skill-category" id="skill-tab-${category.id}" role="tab" aria-selected="${i === 0}" aria-controls="skill-panel" tabindex="${i === 0 ? 0 : -1}" data-category="${i}">${icon(category.icon)}${escapeHTML(category.name)}</button>`).join('');
function selectSkill(index, focus = false) {
  const category = skills[index];
  skillCategories.querySelectorAll('button').forEach((button, i) => {
    button.setAttribute('aria-selected', String(i === index));
    button.tabIndex = i === index ? 0 : -1;
    if (focus && i === index) button.focus();
  });
  skillPanel.setAttribute('aria-labelledby', `skill-tab-${category.id}`);
  skillPanel.innerHTML = `<span class="eyebrow">${escapeHTML(category.name.toUpperCase())}</span><h3>${escapeHTML(category.title)}</h3><p>${escapeHTML(category.description)}</p><div class="skill-list">${category.items.map(item => `<article class="skill-item"><h4>${escapeHTML(item.name)}</h4><span class="skill-level ${item.level !== 'Hands-on project exposure' ? 'foundational' : ''}">${escapeHTML(item.level)}</span><p>${escapeHTML(item.description)}</p><div class="skill-project-links">${item.projects.map(id => `<a href="#${id}">${projectNames[id]}</a>`).join('')}</div></article>`).join('')}</div>`;
}
skillCategories.addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (button) selectSkill(Number(button.dataset.category));
});
skillCategories.addEventListener('keydown', event => {
  const current = Number(event.target.closest('[data-category]')?.dataset.category);
  if (!Number.isFinite(current)) return;
  let next;
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1) % skills.length;
  if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (current - 1 + skills.length) % skills.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = skills.length - 1;
  if (next !== undefined) { event.preventDefault(); selectSkill(next, true); }
});
selectSkill(0);

const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#nav-links');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', `${open ? 'Close' : 'Open'} navigation`);
  if (open) navigation.querySelector('a').focus();
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => { if (!event.target.closest('.nav')) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) { closeMenu(); menuButton.focus(); }
});

// Native dialogs provide inert background content; explicitly wrap keyboard focus as well.
const commandDialog = document.querySelector('#command-dialog');
const recruiterDialog = document.querySelector('#recruiter-dialog');
const dialogOpeners = new WeakMap();
function openDialog(dialog, trigger = document.activeElement) {
  document.querySelectorAll('dialog[open]').forEach(el => el.close());
  closeMenu();
  dialogOpeners.set(dialog, trigger);
  dialog.showModal();
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => {
    const opener = dialogOpeners.get(dialog);
    if (opener?.isConnected && !document.querySelector('dialog[open]')) opener.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); return; }
    if (event.key !== 'Tab') return;
    const elements = [...dialog.querySelectorAll('a[href],button:not([disabled]),input,[tabindex="0"]')].filter(el => el.getClientRects().length);
    const first = elements[0];
    const last = elements.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
});
document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.closeDialog).close()));
document.querySelectorAll('[data-open-recruiter]').forEach(button => button.addEventListener('click', () => openDialog(recruiterDialog, button)));
document.querySelectorAll('[data-dismiss-recruiter]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  recruiterDialog.close();
  goTo(link.hash);
}));
function goTo(hash, openCase = false) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (openCase) target.querySelector('details')?.setAttribute('open', '');
  history.replaceState(null, '', hash);
  target.scrollIntoView({ behavior: root.dataset.motion === 'off' ? 'instant' : 'smooth' });
  target.setAttribute('tabindex', '-1');
  // Let the dialog's close event restore its opener before setting navigation focus.
  requestAnimationFrame(() => target.focus({ preventScroll: true }));
}
function openLink(url, download = false) {
  const link = document.createElement('a');
  link.href = url;
  if (download) link.download = '';
  else { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
  document.body.append(link);
  link.click();
  link.remove();
}
const commandInput = document.querySelector('#command-input');
const commandResults = document.querySelector('#command-results');
let filteredCommands = [];
let activeCommand = 0;
const commands = [
  { label: 'Home', keywords: 'hero top', icon: 'pin', type: 'Navigate', run: () => goTo('#top') },
  { label: 'Explore selected work', keywords: 'projects', icon: 'layers', type: 'Navigate', run: () => goTo('#projects') },
  { label: 'Technical toolkit', keywords: 'skills technologies', icon: 'terminal', type: 'Navigate', run: () => goTo('#skills') },
  { label: 'Engineering journey', keywords: 'about education', icon: 'git', type: 'Navigate', run: () => goTo('#about') },
  { label: 'Contact Satvik', keywords: 'email phone', icon: 'mail', type: 'Navigate', run: () => goTo('#contact') },
  ...Object.entries(projectNames).map(([id, name]) => ({ label: `${name} case study`, keywords: 'project architecture', icon: id === 'sentinel' ? 'shield' : 'code', type: 'Project', run: () => goTo(`#${id}`, true) })),
  { label: 'Recruiter overview', keywords: 'summary internship education', icon: 'briefcase', type: 'Quick view', run: () => openDialog(recruiterDialog, document.querySelector('[data-open-command]')) },
  { label: 'Download résumé', keywords: 'resume cv pdf', icon: 'download', type: 'PDF', run: () => openLink('./Satvik-Pandey-Resume.pdf', true) },
  { label: 'Open GitHub profile', keywords: 'source code', icon: 'github', type: 'External', run: () => openLink(contacts.github) },
  { label: 'Open LinkedIn profile', keywords: 'professional network', icon: 'linkedin', type: 'External', run: () => openLink(contacts.linkedin) },
  { label: 'Compose email in Gmail', keywords: 'contact internship', icon: 'mail', type: 'External', run: () => openLink(contacts.gmail) },
  { label: 'Toggle light / dark theme', keywords: 'appearance color', icon: 'sun', type: 'Preference', run: toggleTheme },
  { label: 'Toggle animations', keywords: 'motion reduced pause play', icon: 'pause', type: 'Preference', run: toggleMotion },
];
function highlightCommand() {
  const options = commandResults.querySelectorAll('[role="option"]');
  options.forEach((option, i) => option.setAttribute('aria-selected', String(i === activeCommand)));
  if (options[activeCommand]) {
    commandInput.setAttribute('aria-activedescendant', options[activeCommand].id);
    options[activeCommand].scrollIntoView({ block: 'nearest', behavior: 'instant' });
  } else commandInput.removeAttribute('aria-activedescendant');
}
function renderCommands() {
  const query = commandInput.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  filteredCommands = commands.filter(command => `${command.label} ${command.keywords}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(query));
  activeCommand = 0;
  commandResults.innerHTML = filteredCommands.length ? filteredCommands.map((command, i) => `<li class="command-result" role="option" id="command-option-${i}" aria-selected="${i === 0}" data-command="${i}">${icon(command.icon)}<span>${escapeHTML(command.label)}</span><span class="command-type">${command.type}</span></li>`).join('') : '<li class="command-empty" role="presentation"><span role="status">No matching commands. Try “work”, “résumé” or “theme”.</span></li>';
  highlightCommand();
}
function runCommand(index) {
  const command = filteredCommands[index];
  if (!command) return;
  commandDialog.close();
  command.run();
}
function openCommands(trigger = document.activeElement) {
  commandInput.value = '';
  openDialog(commandDialog, trigger);
  renderCommands();
  commandInput.focus();
}
document.querySelectorAll('[data-open-command]').forEach(button => button.addEventListener('click', () => openCommands(button)));
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (commandDialog.open) commandDialog.close();
    else openCommands();
  }
});
commandInput.addEventListener('input', renderCommands);
commandInput.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!filteredCommands.length) return;
    activeCommand = (activeCommand + (event.key === 'ArrowDown' ? 1 : -1) + filteredCommands.length) % filteredCommands.length;
    highlightCommand();
  } else if (event.key === 'Enter') { event.preventDefault(); runCommand(activeCommand); }
});
commandResults.addEventListener('click', event => {
  const option = event.target.closest('[data-command]');
  if (option) runCommand(Number(option.dataset.command));
});
commandResults.addEventListener('pointermove', event => {
  const option = event.target.closest('[data-command]');
  if (option) { activeCommand = Number(option.dataset.command); highlightCommand(); }
});

document.querySelectorAll('.copy-email').forEach(button => button.addEventListener('click', async () => {
  let copied = false;
  try { await navigator.clipboard.writeText(contacts.email); copied = true; }
  catch {
    const input = document.createElement('textarea');
    input.value = contacts.email;
    input.setAttribute('aria-label', 'Email address to copy');
    input.style.cssText = 'position:fixed;left:0;top:0;opacity:0;width:1px;height:1px;';
    document.body.append(input);
    input.select();
    try { copied = document.execCommand('copy'); } catch { /* Show manual fallback below. */ }
    input.remove();
    button.focus({ preventScroll: true });
  }
  toast(copied ? 'Email address copied.' : `Select and copy the displayed email: ${contacts.email}`);
}));

hydrateIcons();
syncSettings();
// Scroll effects never block content or alter native scrolling.
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.remove('pending'); revealObserver.unobserve(entry.target); }
}), { threshold: .06 });
reveals.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) el.classList.add('pending'); revealObserver.observe(el); });
root.classList.add('motion-ready');
const sections = [...document.querySelectorAll('main > section[id]')];
let scrollQueued = false;
function updateScroll() {
  scrollQueued = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector('#scroll-progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  const current = [...sections].reverse().find(section => section.getBoundingClientRect().top < innerHeight * .4);
  navigation.querySelectorAll('a').forEach(link => {
    if (link.hash === `#${current?.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); } }, { passive: true });
updateScroll();
const flowVisibility = new IntersectionObserver(entries => entries.forEach(entry => {
  architectureFlow.classList.toggle('offscreen', !entry.isIntersecting);
}));
flowVisibility.observe(architectureFlow);
document.addEventListener('visibilitychange', () => root.classList.toggle('page-hidden', document.hidden));
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      if (root.dataset.motion === 'off') return;
      const rect = button.getBoundingClientRect();
      button.style.transform = `translate(${((event.clientX - rect.left) / rect.width - .5) * 5}px, ${((event.clientY - rect.top) / rect.height - .5) * 5}px)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });
}
const stage = document.querySelector('#system-stage');
const sceneLoader = new IntersectionObserver(async entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  sceneLoader.disconnect();
  try {
    const { initScene } = await import('./scene.js');
    initScene();
  } catch {
    document.querySelector('#scene-status').textContent = 'STATIC SYSTEM VIEW';
  }
}, { rootMargin: '100px' });
sceneLoader.observe(stage);
