const VALID_CATEGORY_WIDTHS = new Set(['1/4', '1/3', '1/2', '2/3', '3/4', '2', '3', 'full']);
const VALID_CARD_WIDTHS = new Set(['xs', 'sm', '2', '3', 'full']);

function isValidWidth(kind, value) {
  return kind === 'categories' ? VALID_CATEGORY_WIDTHS.has(value) : VALID_CARD_WIDTHS.has(value);
}

function cleanLabel(value) {
  return typeof value === 'string' ? value.trim().slice(0, 40) : '';
}

function cleanIconId(value) {
  return typeof value === 'string' && /^[a-z0-9-]{1,24}$/.test(value) ? value : undefined;
}

function finalizeLayout(order, groups, widths, customCategories, categoryMeta, hidden) {
  const result = { order, groups, widths };
  if (customCategories.length) result.customCategories = customCategories;
  if (Object.keys(categoryMeta).length) result.categoryMeta = categoryMeta;
  if (hidden.length) result.hidden = hidden;
  return result;
}

export function restoreLayout(saved, categories, services) {
  const defaultIds = new Set(categories.map(category => category.id));
  const customCategories = [];
  const customIds = new Set();

  if (Array.isArray(saved?.customCategories)) {
    for (const entry of saved.customCategories) {
      if (!entry || typeof entry !== 'object') continue;
      const id = typeof entry.id === 'string' && /^custom-[a-z0-9-]{1,32}$/.test(entry.id) ? entry.id : null;
      const label = cleanLabel(entry.label);
      if (!id || !label || defaultIds.has(id) || customIds.has(id)) continue;
      customIds.add(id);
      const iconId = cleanIconId(entry.iconId);
      customCategories.push(iconId ? { id, label, iconId } : { id, label });
    }
  }

  const allCategories = [...categories, ...customCategories];
  const validCategoryIds = new Set(allCategories.map(category => category.id));

  const order = [...new Set((Array.isArray(saved?.order) ? saved.order : [])
    .filter(id => validCategoryIds.has(id)))];
  for (const category of allCategories) {
    if (!order.includes(category.id)) order.push(category.id);
  }

  const groups = Object.fromEntries(order.map(id => [id, []]));
  const remaining = new Set(services.map(service => service.id));
  for (const id of order) {
    const cards = saved?.groups?.[id];
    if (Array.isArray(cards)) {
      groups[id] = cards.filter(cardId => remaining.delete(cardId));
    }
  }
  for (const service of services) {
    if (!remaining.has(service.id)) continue;
    const category = categories.find(entry => entry.label === service.category);
    const targetId = category && groups[category.id] ? category.id : order[0];
    if (targetId) groups[targetId].push(service.id);
  }

  const widths = { categories: {}, cards: {} };
  for (const [kind, ids] of [['categories', order], ['cards', services.map(service => service.id)]]) {
    for (const id of ids) {
      const value = saved?.widths?.[kind]?.[id];
      if (isValidWidth(kind, value)) widths[kind][id] = value;
    }
  }

  const categoryMeta = {};
  if (saved?.categoryMeta && typeof saved.categoryMeta === 'object') {
    for (const id of defaultIds) {
      const meta = saved.categoryMeta[id];
      if (!meta || typeof meta !== 'object') continue;
      const label = cleanLabel(meta.label);
      const iconId = cleanIconId(meta.iconId);
      const entry = {};
      const orig = categories.find(c => c.id === id);
      if (label && label !== orig?.label) entry.label = label;
      if (iconId) entry.iconId = iconId;
      if (Object.keys(entry).length) categoryMeta[id] = entry;
    }
  }

  const validServiceIds = new Set(services.map(service => service.id));
  const hidden = Array.isArray(saved?.hidden)
    ? [...new Set(saved.hidden.filter(id => validServiceIds.has(id)))]
    : [];

  return finalizeLayout(order, groups, widths, customCategories, categoryMeta, hidden);
}

export function resolveCategories(layout, defaultCategories) {
  const byId = new Map();
  for (const cat of defaultCategories) {
    const override = layout.categoryMeta?.[cat.id];
    byId.set(cat.id, {
      ...cat,
      label: override?.label || cat.label,
      iconId: override?.iconId || cat.iconId || cat.id,
      custom: false,
    });
  }
  for (const custom of layout.customCategories || []) {
    byId.set(custom.id, {
      id: custom.id,
      label: custom.label,
      iconId: custom.iconId || 'folder',
      custom: true,
    });
  }
  return layout.order.map(id => byId.get(id)).filter(Boolean);
}

export function moveInLayout(layout, source, target) {
  if (source.kind !== target.kind) return layout;
  if (source.kind === 'category') {
    const order = [...layout.order];
    const from = order.indexOf(source.id);
    const to = order.indexOf(target.id);
    if (from < 0 || to < 0 || from === to) return layout;
    order.splice(from, 1);
    order.splice(to, 0, source.id);
    return { ...layout, order };
  }

  const from = layout.groups[source.group];
  const to = layout.groups[target.group];
  if (!from?.includes(source.id) || !to || source.id === target.id) return layout;
  const position = target.id ? to.indexOf(target.id) : to.length;
  if (position < 0) return layout;
  const movedFrom = from.filter(id => id !== source.id);
  const movedTo = source.group === target.group ? movedFrom : [...to];
  movedTo.splice(position, 0, source.id);
  return { ...layout, groups: { ...layout.groups, [source.group]: movedFrom, [target.group]: movedTo } };
}

export function moveCategoryStep(layout, id, delta) {
  const idx = layout.order.indexOf(id);
  const next = idx + delta;
  if (idx < 0 || next < 0 || next >= layout.order.length) return layout;
  return moveInLayout(layout, { kind: 'category', id }, { kind: 'category', id: layout.order[next] });
}

export function moveCardStep(layout, group, id, delta) {
  const cards = layout.groups[group];
  if (!Array.isArray(cards)) return layout;
  const idx = cards.indexOf(id);
  const next = idx + delta;
  if (idx < 0 || next < 0 || next >= cards.length) return layout;
  return moveInLayout(layout, { kind: 'card', group, id }, { kind: 'card', group, id: cards[next] });
}

export function moveCardToGroup(layout, fromGroup, id, toGroup) {
  if (fromGroup === toGroup || !layout.groups[toGroup]) return layout;
  return moveInLayout(layout, { kind: 'card', group: fromGroup, id }, { kind: 'card', group: toGroup });
}

export function setItemWidth(layout, kind, id, width) {
  const nextKindWidths = { ...(layout.widths?.[kind] || {}) };
  const isDefault = kind === 'categories' ? (width === '1' || width === '1/2') : width === '1';
  if (isDefault || !isValidWidth(kind, width)) delete nextKindWidths[id];
  else nextKindWidths[id] = width;
  return {
    ...layout,
    widths: {
      categories: layout.widths?.categories || {},
      cards: layout.widths?.cards || {},
      [kind]: nextKindWidths,
    },
  };
}

export function addCategory(layout, rawLabel, iconId = 'folder') {
  const label = cleanLabel(rawLabel);
  if (!label) return layout;
  const slug = label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 18) || 'groupe';
  let id = `custom-${slug}`;
  let suffix = 2;
  const existing = new Set(layout.order);
  while (existing.has(id)) {
    id = `custom-${slug}-${suffix++}`;
  }
  const cleanIcon = cleanIconId(iconId) || 'folder';
  const customCategories = [...(layout.customCategories || []), { id, label, iconId: cleanIcon }];
  return finalizeLayout(
    [...layout.order, id],
    { ...layout.groups, [id]: [] },
    layout.widths,
    customCategories,
    layout.categoryMeta || {},
    layout.hidden || [],
  );
}

export function updateCategory(layout, id, patch, defaultCategories = []) {
  const nextLabel = patch.label !== undefined ? cleanLabel(patch.label) : undefined;
  const nextIcon = patch.iconId !== undefined ? cleanIconId(patch.iconId) : undefined;
  const isCustom = (layout.customCategories || []).some(c => c.id === id);

  if (isCustom) {
    const customCategories = (layout.customCategories || []).map(c => {
      if (c.id !== id) return c;
      return {
        ...c,
        ...(nextLabel ? { label: nextLabel } : {}),
        ...(nextIcon ? { iconId: nextIcon } : {}),
      };
    });
    return finalizeLayout(layout.order, layout.groups, layout.widths, customCategories, layout.categoryMeta || {}, layout.hidden || []);
  }

  const orig = defaultCategories.find(c => c.id === id);
  const categoryMeta = { ...(layout.categoryMeta || {}) };
  const current = { ...(categoryMeta[id] || {}) };
  if (nextLabel) {
    if (nextLabel === orig?.label) delete current.label;
    else current.label = nextLabel;
  }
  if (nextIcon) {
    if (nextIcon === (orig?.iconId || orig?.id)) delete current.iconId;
    else current.iconId = nextIcon;
  }
  if (Object.keys(current).length) categoryMeta[id] = current;
  else delete categoryMeta[id];

  return finalizeLayout(layout.order, layout.groups, layout.widths, layout.customCategories || [], categoryMeta, layout.hidden || []);
}

export function deleteCategory(layout, id) {
  const customCategories = (layout.customCategories || []).filter(c => c.id !== id);
  if (customCategories.length === (layout.customCategories || []).length) {
    // Built-in categories cannot be deleted, only renamed or collapsed.
    return layout;
  }
  const order = layout.order.filter(item => item !== id);
  if (!order.length) return layout;
  const groups = { ...layout.groups };
  const orphaned = groups[id] || [];
  delete groups[id];
  const fallback = order[0];
  groups[fallback] = [...(groups[fallback] || []), ...orphaned];

  const catWidths = { ...(layout.widths?.categories || {}) };
  delete catWidths[id];
  const widths = { categories: catWidths, cards: { ...(layout.widths?.cards || {}) } };
  return finalizeLayout(order, groups, widths, customCategories, layout.categoryMeta || {}, layout.hidden || []);
}

export function toggleHiddenService(layout, serviceId) {
  const current = new Set(layout.hidden || []);
  if (current.has(serviceId)) current.delete(serviceId);
  else current.add(serviceId);
  return finalizeLayout(
    layout.order,
    layout.groups,
    layout.widths,
    layout.customCategories || [],
    layout.categoryMeta || {},
    [...current],
  );
}

export function applyLayoutPreset(layout, presetId, defaultCategories, services) {
  if (presetId === 'default') {
    return restoreLayout(null, defaultCategories, services);
  }
  const base = restoreLayout(layout, defaultCategories, services);
  if (presetId === 'wide') {
    const categories = Object.fromEntries(base.order.map(id => [id, 'full']));
    return { ...base, widths: { categories, cards: {} } };
  }
  if (presetId === 'compact') {
    const categories = Object.fromEntries(base.order.map(id => [id, '1/3']));
    const cards = Object.fromEntries(services.map(s => [s.id, 'sm']));
    return { ...base, widths: { categories, cards } };
  }
  if (presetId === 'mini') {
    const categories = Object.fromEntries(base.order.map(id => [id, '1/4']));
    const cards = Object.fromEntries(services.map(s => [s.id, 'xs']));
    return { ...base, widths: { categories, cards } };
  }
  if (presetId === 'focus') {
    const priority = ['media', 'downloads'];
    const order = [
      ...priority.filter(id => base.order.includes(id)),
      ...base.order.filter(id => !priority.includes(id)),
    ];
    const categories = {};
    if (order.includes('media')) categories.media = 'full';
    return { ...base, order, widths: { categories, cards: {} } };
  }
  return base;
}
