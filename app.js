'use strict';

const $ = id => document.getElementById(id);
const storageKey = 'linear-algebra-maps-v1';
const graph = $('graph');
const themes = window.courseMaps;
const width = 206;
const height = 58;
const svgNS = 'http://www.w3.org/2000/svg';
const saved = readState();
let state = saved || { ...structuredClone(window.initialGraph), active: themes[0].id, views: {} };
let selected = null;
let view = state.views[state.active] || { x: 0, y: 0, scale: 1 };
let drag = null;
let edit = null;
let renderedMap = null;

function readState() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(data?.nodes) && Array.isArray(data.edges) && data.views &&
        themes.some(theme => theme.id === data.active)) return data;
  } catch (error) {
    console.warn('Could not read the saved graph.', error);
  }
  return null;
}

function save() {
  state.views[state.active] = { ...view };
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    $('save-status').textContent = 'Saved on this device';
  } catch (error) {
    $('save-status').textContent = 'Local storage unavailable';
    console.warn('Could not save the graph.', error);
  }
}

function element(tag, value, options = {}) {
  const item = document.createElement(tag);
  if (value) item.textContent = value;
  Object.assign(item, options);
  return item;
}

function svg(tag, attributes = {}, value) {
  const item = document.createElementNS(svgNS, tag);
  Object.entries(attributes).forEach(([key, val]) => item.setAttribute(key, val));
  if (value) item.textContent = value;
  return item;
}

function button(label, action, style) {
  const item = element('button', label, { type: 'button', className: style || '' });
  item.addEventListener('click', action);
  return item;
}

function node(id) { return state.nodes.find(item => item.id === id); }
function edge(id) { return state.edges.find(item => item.id === id); }
function theme(id) { return themes.find(item => item.id === id); }
function visibleNodes() { return state.nodes.filter(item => item.map === state.active); }
function relatedEdges(id) { return state.edges.filter(item => item.from === id || item.to === id); }
function currentNode() { return selected?.type === 'node' ? node(selected.id) : null; }
function currentEdge() { return selected?.type === 'edge' ? edge(selected.id) : null; }

function switchMap(id, focus = null) {
  const changed = id !== state.active;
  if (changed) {
    state.views[state.active] = { ...view };
    state.active = id;
    view = state.views[id] || fittedView();
  }
  selected = focus;
  render();
  if (changed && !state.views[id]) view = fittedView();
  if (focus?.type === 'node') {
    const target = node(focus.id);
    const x = target.x * view.scale + view.x;
    const y = target.y * view.scale + view.y;
    if (x < 75 || y < 45 || x > graph.clientWidth - 75 || y > graph.clientHeight - 45) {
      view.x = graph.clientWidth / 2 - target.x * view.scale;
      view.y = graph.clientHeight / 2 - target.y * view.scale;
    }
  }
  updateView();
  save();
}

function select(type, id) {
  selected = { type, id };
  renderSelection();
  renderInspector();
  if (window.matchMedia('(max-width: 850px)').matches) {
    $('inspector').scrollIntoView({ block: 'nearest' });
  }
}

function renderSelection() {
  graph.querySelectorAll('[data-id]').forEach(item => {
    const active = selected?.id === item.dataset.id;
    item.classList.toggle('selected', active);
    if (active) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
}

function updateView() {
  $('viewport').setAttribute('transform', 'translate(' + view.x + ' ' + view.y + ') scale(' + view.scale + ')');
  $('zoom-level').value = Math.round(view.scale * 100) + '%';
}

function fittedView() {
  const items = visibleNodes();
  const w = graph.clientWidth || 900;
  const h = graph.clientHeight || 520;
  if (!items.length) return { x: w / 2, y: h / 2, scale: 1 };
  let minX = Math.min(...items.map(item => item.x)) - width / 2;
  let maxX = Math.max(...items.map(item => item.x)) + width / 2;
  let minY = Math.min(...items.map(item => item.y)) - height / 2;
  let maxY = Math.max(...items.map(item => item.y)) + height / 2;
  if (renderedMap === state.active) {
    const bounds = $("viewport").getBBox();
    minX = Math.min(minX, bounds.x);
    maxX = Math.max(maxX, bounds.x + bounds.width);
    minY = Math.min(minY, bounds.y);
    maxY = Math.max(maxY, bounds.y + bounds.height);
  }
  const scale = Math.max(.02, Math.min(1.35, (w - 36) / (maxX - minX), (h - 76) / (maxY - minY)));
  return { x: (w - (maxX + minX) * scale) / 2, y: (h - 38 - (maxY + minY) * scale) / 2, scale };
}

function zoom(multiplier, x = graph.clientWidth / 2, y = graph.clientHeight / 2) {
  const next = Math.max(.02, Math.min(3, view.scale * multiplier));
  view.x = x - (x - view.x) * next / view.scale;
  view.y = y - (y - view.y) * next / view.scale;
  view.scale = next;
  updateView();
  save();
}

function fit() {
  view = fittedView();
  updateView();
  save();
}

const measure = document.createElement('canvas').getContext('2d');
function wrap(value, limit, font, maxLines) {
  measure.font = font;
  const lines = [];
  let line = '';
  for (const word of value.split(/\s+/)) {
    const next = line ? line + ' ' + word : word;
    if (measure.measureText(next).width <= limit) line = next;
    else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  const clipped = lines.slice(0, maxLines);
  return clipped.map((entry, index) => {
    const ellipsis = index === maxLines - 1 && lines.length > maxLines;
    if (!ellipsis && measure.measureText(entry).width <= limit) return entry;
    while (entry.length && measure.measureText(entry + '…').width > limit) entry = entry.slice(0, -1);
    return entry + '…';
  });
}

function port(item, toward, gap = 0) {
  const dx = toward.x - item.x;
  const dy = toward.y - item.y;
  if (!dx && !dy) return { x: item.x, y: item.y - height / 2 - gap };
  const distance = Math.min((width / 2 + gap) / Math.abs(dx), (height / 2 + gap) / Math.abs(dy));
  return { x: item.x + dx * distance, y: item.y + dy * distance };
}

function curvePoint(start, control, end, t) {
  return {
    x: (1 - t) ** 2 * start.x + 2 * t * (1 - t) * control.x + t ** 2 * end.x,
    y: (1 - t) ** 2 * start.y + 2 * t * (1 - t) * control.y + t ** 2 * end.y
  };
}

function overlap(point, box, w = 0, h = 0) {
  return Math.abs(point.x - box.x) < (w + box.w) / 2 + 5 &&
    Math.abs(point.y - box.y) < (h + box.h) / 2 + 5;
}

function route(from, to, boxes, occupied, labelWidth, labelHeight) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  let best = null;
  for (const bend of [0, 40, -40, 88, -88, 140, -140, 212, -212]) {
    const control = { x: (from.x + to.x) / 2 - dy / length * bend, y: (from.y + to.y) / 2 + dx / length * bend };
    const start = port(from, control, 1);
    const end = port(to, control, 5);
    let crossings = 0;
    for (let step = 1; step < 12; step++) {
      const sample = curvePoint(start, control, end, step / 12);
      if (boxes.some(box => box.id !== from.id && box.id !== to.id && overlap(sample, box))) crossings++;
    }
    for (const t of [.5, .37, .63, .25, .75]) {
      const label = curvePoint(start, control, end, t);
      const collisions = boxes.concat(occupied).filter(box => overlap(label, box, labelWidth, labelHeight)).length;
      const score = crossings * 40 + collisions * 75 + Math.abs(bend) / 28 + Math.abs(t - .5) * 8;
      if (!best || score < best.score) best = { start, control, end, label, score };
      if (score === 0) return best;
    }
  }
  const obstacles = boxes.concat(occupied);
  if (!obstacles.some(box => overlap(best.label, box, labelWidth, labelHeight))) return best;

  const anchor = best.label;
  for (const radius of [18, 30, 45, 65, 90, 120, 160, 215]) {
    for (let direction = 0; direction < 12; direction++) {
      const angle = direction * Math.PI / 6;
      const label = { x: anchor.x + Math.cos(angle) * radius, y: anchor.y + Math.sin(angle) * radius };
      if (!obstacles.some(box => overlap(label, box, labelWidth, labelHeight))) return { ...best, label, anchor };
    }
  }
  return best;
}

function interact(item, id, type, title) {
  item.dataset.id = id;
  item.dataset.type = type;
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', title);
  item.append(svg('title', {}, title));
  item.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(type, id);
    }
  });
}

function renderGraph() {
  const items = visibleNodes();
  const indexed = new Map(items.map(item => [item.id, item]));
  const boxes = items.map(item => ({ ...item, w: width, h: height }));
  const occupied = [];
  const lines = document.createDocumentFragment();
  const labels = document.createDocumentFragment();
  const cards = document.createDocumentFragment();
  for (const link of state.edges) {
    const from = indexed.get(link.from);
    const to = indexed.get(link.to);
    if (!from || !to) continue;
    const words = wrap(link.label, 130, '550 11.5px Segoe UI', 2);
    const w = Math.ceil(Math.max(...words.map(word => measure.measureText(word).width))) + 15;
    const h = words.length * 13 + 6;
    const { start, control, end, label, anchor } = route(from, to, boxes, occupied, w, h);
    occupied.push({ ...label, w, h });
    const path = svg('path', { class: 'edge', d: 'M' + start.x + ',' + start.y + ' Q' + control.x + ',' + control.y + ' ' + end.x + ',' + end.y });
    path.dataset.id = link.id;
    if (link.directed) path.setAttribute('marker-end', 'url(#arrow)');
    lines.append(path);
    if (anchor) lines.append(svg("line", { class: "leader", x1: anchor.x, y1: anchor.y, x2: label.x, y2: label.y }));
    const tag = svg('g', { class: 'edge-label', transform: 'translate(' + label.x + ' ' + label.y + ')' });
    interact(tag, link.id, 'edge', relationshipText(link));
    tag.append(svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 5 }));
    words.forEach((word, i) => tag.append(svg('text', { 'text-anchor': 'middle', y: 4 + 13 * (i - (words.length - 1) / 2) }, word)));
    labels.append(tag);
  }
  for (const item of items) {
    const card = svg('g', { class: 'node', transform: 'translate(' + item.x + ' ' + item.y + ')' });
    interact(card, item.id, 'node', item.name);
    card.append(svg('rect', { x: -width / 2, y: -height / 2, width, height, rx: 9 }));
    card.append(svg('rect', { class: 'stripe', x: -width / 2 + 5, y: -16, width: 3, height: 32, rx: 2 }));
    const count = relatedEdges(item.id).filter(link => node(link.from).map !== node(link.to).map).length;
    const words = wrap(item.name, count ? 150 : 177, '650 15px Segoe UI', 2);
    words.forEach((word, i) => card.append(svg('text', { x: -width / 2 + 16, y: 5 + 17 * (i - (words.length - 1) / 2) }, word)));
    if (count) card.append(svg('text', { class: 'link-count', x: width / 2 - 9, y: 4, 'text-anchor': 'end' }, '↗' + count));
    cards.append(card);
  }
  $('wires').replaceChildren(lines);
  $('labels').replaceChildren(labels);
  $('nodes').replaceChildren(cards);
  renderedMap = state.active;
  renderSelection();
}

function relationshipText(link) {
  const direction = link.directed ? ' → ' : ' — ';
  return node(link.from).name + direction + link.label + direction + node(link.to).name;
}

function connectionCard(link, source) {
  const card = element('div', '', { className: 'link-card' });
  card.append(button(relationshipText(link), () => select('edge', link.id)));
  const other = source && node(link.from === source.id ? link.to : link.from);
  if (other) {
    const caption = other.map === state.active ? 'Open ' + other.name : 'Open ' + other.name + ' · ' + theme(other.map).name;
    card.append(button(caption, () => switchMap(other.map, { type: 'node', id: other.id })));
  } else {
    card.append(element('small', theme(node(link.from).map).name + ' ↔ ' + theme(node(link.to).map).name));
  }
  return card;
}

function renderInspector() {
  const panel = $('inspector');
  const item = currentNode();
  const link = currentEdge();
  panel.replaceChildren();
  if (item) {
    panel.append(element('p', 'Concept', { className: 'kicker' }), element('h3', item.name), element('p', item.definition));
    const actions = element('div', '', { className: 'item-actions' });
    actions.append(button('Edit', () => openNode(item)), button('Connect', () => openEdge(null, item.id)),
      button('Delete', () => remove('node', item), 'danger'));
    panel.append(actions, element('h3', 'Connections'));
    const list = element('div', '', { className: 'links' });
    relatedEdges(item.id).forEach(relation => list.append(connectionCard(relation, item)));
    if (!list.childElementCount) list.append(element('p', 'No connections yet.'));
    panel.append(list);
  } else if (link) {
    panel.append(element('p', 'Connection', { className: 'kicker' }), element('h3', link.label), element('p', relationshipText(link)));
    const actions = element('div', '', { className: 'item-actions' });
    actions.append(button('Edit', () => openEdge(link)), button('Delete', () => remove('edge', link), 'danger'));
    panel.append(actions);
    for (const endpoint of [node(link.from), node(link.to)]) {
      const card = element('div', '', { className: 'link-card' });
      card.append(button(endpoint.name, () => switchMap(endpoint.map, { type: 'node', id: endpoint.id })), element('small', theme(endpoint.map).name));
      panel.append(card);
    }
  } else {
    panel.append(element('h3', 'Explore the map'),
      element('p', 'Select a concept for its definition or a connection for its relationship.'),
      element('h3', 'Links to other maps'));
    const list = element('div', '', { className: 'links' });
    state.edges.filter(relation => {
      const from = node(relation.from).map;
      const to = node(relation.to).map;
      return from !== to && (from === state.active || to === state.active);
    }).forEach(relation => list.append(connectionCard(relation)));
    if (!list.childElementCount) list.append(element('p', 'No cross-map connections yet.'));
    panel.append(list);
  }
}

function render() {
  const map = theme(state.active);
  document.documentElement.style.setProperty('--accent', map.color);
  $('map-title').textContent = map.name;
  $('map-meta').textContent = map.chapters + ' · ' + visibleNodes().length + ' concepts';
  $('maps').replaceChildren(...themes.map(item => {
    const tab = button(item.name, () => switchMap(item.id));
    if (item.id === state.active) tab.setAttribute('aria-current', 'true');
    return tab;
  }));
  $('add-edge').disabled = state.nodes.length < 2;
  renderGraph();
  renderInspector();
  updateView();
}

function field(label, input) {
  const wrapper = element('label', label);
  wrapper.append(input);
  return wrapper;
}

function openNode(item) {
  edit = { type: 'node', item };
  $('editor-title').textContent = item ? 'Edit concept' : 'Add concept';
  const name = element('input', '', { id: 'concept-name', value: item?.name || '', required: true, maxLength: 80 });
  const definition = element('textarea', '', { id: 'definition', value: item?.definition || '', required: true, maxLength: 500 });
  $('fields').replaceChildren(field('Mathematical name', name), field('Definition', definition));
  $('editor').showModal();
  name.focus();
}

function endpointField(id, caption, value) {
  const input = element('select', '', { id, required: true });
  for (const map of themes) {
    const options = element('optgroup', '', { label: map.name });
    state.nodes.filter(item => item.map === map.id).forEach(item => options.append(element('option', item.name, { value: item.id })));
    if (options.childElementCount) input.append(options);
  }
  input.value = value;
  return field(caption, input);
}

function openEdge(link, from = currentNode()?.id) {
  edit = { type: 'edge', item: link };
  $('editor-title').textContent = link ? 'Edit connection' : 'Add connection';
  const source = link?.from || from || visibleNodes()[0]?.id || state.nodes[0]?.id;
  const target = link?.to || visibleNodes().find(item => item.id !== source)?.id || state.nodes.find(item => item.id !== source)?.id;
  const label = element('input', '', { id: 'relation-label', required: true, maxLength: 120, value: link?.label || '' });
  const arrow = field('Directional arrow', element('input', '', { id: 'directed', type: 'checkbox', checked: link?.directed ?? true }));
  arrow.className = 'check';
  $('fields').replaceChildren(endpointField('from', 'From', source), endpointField('to', 'To', target), field('Relationship label', label), arrow);
  $('to').setCustomValidity('');
  $('editor').showModal();
  label.focus();
}

function addPosition() {
  const center = { x: (graph.clientWidth / 2 - view.x) / view.scale, y: (graph.clientHeight / 2 - view.y) / view.scale };
  const items = visibleNodes();
  for (let distance = 0; ; distance++) {
    for (let row = -distance; row <= distance; row++) {
      for (let col = -distance; col <= distance; col++) {
        const point = { x: center.x + col * 250, y: center.y + row * 96 };
        if (items.every(item => !overlap(point, { ...item, w: width, h: height }, width, height))) return point;
      }
    }
  }
}

function remove(type, item) {
  const message = type === 'node' ? 'Delete “' + item.name + '” and its connections?' : 'Delete this connection?';
  if (!window.confirm(message)) return;
  if (type === 'node') {
    state.nodes = state.nodes.filter(entry => entry.id !== item.id);
    state.edges = state.edges.filter(entry => entry.from !== item.id && entry.to !== item.id);
  } else state.edges = state.edges.filter(entry => entry.id !== item.id);
  selected = null;
  render();
  save();
}

$('form').addEventListener('input', event => {
  event.target.setCustomValidity?.('');
  $('to')?.setCustomValidity('');
});

function trimmed(id) {
  const input = $(id);
  const value = input.value.trim();
  if (!value) {
    input.setCustomValidity('Enter a value.');
    input.reportValidity();
  }
  return value;
}

$('form').addEventListener('submit', event => {
  event.preventDefault();
  const existing = edit.item;
  const id = existing?.id || crypto.randomUUID();
  if (edit.type === 'node') {
    const name = trimmed('concept-name');
    if (!name) return;
    const definition = trimmed('definition');
    if (!definition) return;
    if (existing) Object.assign(existing, { name, definition });
    else state.nodes.push({ id, name, definition, map: state.active, ...addPosition() });
  } else {
    const from = $('from').value;
    const to = $('to').value;
    if (from === to) {
      $('to').setCustomValidity('Choose a different concept.');
      $('to').reportValidity();
      return;
    }
    const label = trimmed('relation-label');
    if (!label) return;
    const values = { from, to, label, directed: $('directed').checked };
    if (existing) Object.assign(existing, values);
    else state.edges.push({ id, ...values });
  }
  const type = edit.type;
  $('editor').close();
  switchMap(type === 'node' ? state.active : node(edge(id).from).map, { type, id });
});

graph.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  const target = event.target.closest('[data-type]');
  const item = target?.dataset.type === 'node' ? node(target.dataset.id) : null;
  drag = { id: event.pointerId, target, item, x: event.clientX, y: event.clientY,
    originX: item?.x ?? view.x, originY: item?.y ?? view.y, moved: false };
  graph.setPointerCapture(event.pointerId);
});

graph.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId || drag.target?.dataset.type === 'edge') return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  drag.moved = true;
  graph.classList.add('dragging');
  if (drag.item) {
    drag.item.x = drag.originX + dx / view.scale;
    drag.item.y = drag.originY + dy / view.scale;
    renderGraph();
  } else {
    view.x = drag.originX + dx;
    view.y = drag.originY + dy;
    updateView();
  }
});

function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const { moved, target } = drag;
  drag = null;
  graph.classList.remove('dragging');
  if (moved) save();
  else if (event.type === 'pointerup' && target) select(target.dataset.type, target.dataset.id);
  else if (event.type === 'pointerup') {
    selected = null;
    renderSelection();
    renderInspector();
  }
}

graph.addEventListener('pointerup', endDrag);
graph.addEventListener('pointercancel', endDrag);
graph.addEventListener('lostpointercapture', endDrag);
graph.addEventListener('wheel', event => {
  event.preventDefault();
  const bounds = graph.getBoundingClientRect();
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1);
  zoom(Math.exp(-Math.max(-180, Math.min(180, delta)) * .002), event.clientX - bounds.left, event.clientY - bounds.top);
}, { passive: false });

$('add-node').onclick = () => openNode();
$('add-edge').onclick = () => openEdge();
$('cancel').onclick = () => $('editor').close();
$('zoom-in').onclick = () => zoom(1.2);
$('zoom-out').onclick = () => zoom(1 / 1.2);
$('fit').onclick = fit;

render();
if (!saved?.views[state.active]) fit();
else save();



