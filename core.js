function rice(f) { return f.reach * f.impact * (f.confidence / 100) / f.effort; }
function validate(list) {
  for (var i = 0; i < list.length; i++) { var f = list[i], k = ['reach', 'impact', 'confidence', 'effort']; for (var j = 0; j < k.length; j++) if (typeof f[k[j]] !== 'number' || f[k[j]] < 0) return 'Feature ' + (i + 1) + ' needs a number for ' + k[j] + '.'; if (!(f.effort > 0)) return 'Feature ' + (i + 1) + ': effort must be above zero.'; if (f.confidence > 100) return 'Feature ' + (i + 1) + ': confidence is a percentage up to 100.'; }
  return '';
}
function rank(list, capacity) {
  var r = list.map(function (f) { return { name: f.name || 'Feature', score: rice(f), effort: f.effort, confidence: f.confidence }; }).sort(function (a, b) { return b.score - a.score || (a.name < b.name ? -1 : 1); });
  var left = capacity; r.forEach(function (x) { x.fits = capacity > 0 ? (x.effort <= left ? (left -= x.effort, true) : false) : null; });
  return { rows: r, used: capacity > 0 ? capacity - left : 0 };
}
function run(inputs) {
  var l; try { l = JSON.parse(inputs[0]); } catch (e) { return { error: 'Features must be valid JSON: ' + e.message }; }
  if (!Array.isArray(l) || !l.length) return { error: 'Expected a non-empty JSON array of features.' };
  var bad = validate(l); if (bad) return { error: bad };
  var cap = Number(inputs[1]) || 0, r = rank(l, cap), items = [];
  r.rows.forEach(function (x) {
    if (x.confidence < 60) items.push({ sev: 'medium', title: x.name + ': low confidence (' + x.confidence + '%)', text: 'Run a quick test or customer call before committing a quarter to it.' });
    if (x.effort > 6) items.push({ sev: 'medium', title: x.name + ': big bet (' + x.effort + ' person-months)', text: 'Consider a smaller first slice that proves the idea.' });
  });
  if (cap > 0) items.push({ sev: 'ok', title: 'Plan for ' + cap + ' person-months', text: 'Fits: ' + (r.rows.filter(function (x) { return x.fits; }).map(function (x) { return x.name; }).join(', ') || 'nothing') + '. Left out: ' + (r.rows.filter(function (x) { return x.fits === false; }).map(function (x) { return x.name; }).join(', ') || 'nothing') + '.' });
  return {
    stats: [['features', r.rows.length], ['top feature', r.rows[0].name], ['top score', Math.round(r.rows[0].score)], ['capacity used', cap > 0 ? r.used + ' of ' + cap : 'not set']],
    table: { head: ['#', 'Feature', 'RICE score', 'Effort', cap > 0 ? 'Fits' : ''].filter(Boolean), rows: r.rows.map(function (x, i) { var row = [i + 1, x.name, Math.round(x.score * 10) / 10, x.effort]; if (cap > 0) row.push(x.fits ? 'yes' : 'no'); return row; }) },
    items: items
  };
}
var SAMPLE_INPUTS = [JSON.stringify([
  { name: 'Slack summary digest', reach: 4000, impact: 2, confidence: 80, effort: 2 },
  { name: 'Ticket auto-routing', reach: 6000, impact: 3, confidence: 50, effort: 6 },
  { name: 'Dark mode', reach: 8000, impact: 0.5, confidence: 100, effort: 1 },
  { name: 'Custom agent builder', reach: 1500, impact: 3, confidence: 60, effort: 8 }
], null, 1), '10'];
