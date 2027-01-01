/* Koppeling met Spiritual Pressure: inloggen met hetzelfde e-mailadres en de afgeronde taken LEZEN.
   Dit bestand schrijft nooit iets naar Spiritual Pressure.
   De tuin zelf wordt bewaard in de database van Plant Collector (onderaan: TUINEN), in een eigen tabel. Zie database/tuinen.sql. Zonder adres en sleutel staat de koppeling uit.
   url en sleutel zijn de openbare gegevens die ook in de Spiritual Pressure-app zelf staan. */
{
const SPIRITUAL = { url: 'https://yxkqrqjpsyiupnugekxe.supabase.co', sleutel: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl4a3FycWpwc3lpdXBudWdla3hlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwNjcxMzUsImV4cCI6MjEwNzY0MzEzNX0.xC9NTdhOFg7UdDvDEuThHmHByojCEVNicIzPzNxnDEQ' };

if (SPIRITUAL.url && SPIRITUAL.sleutel) {
  const BEWAAR = 'vensterbank-login', basis = SPIRITUAL.url.replace(/\/+$/, '');
  let login = null; try { login = JSON.parse(localStorage.getItem(BEWAAR)); } catch (e) {}
  const zet = l => { login = l; try { l ? localStorage.setItem(BEWAAR, JSON.stringify(l)) : localStorage.removeItem(BEWAAR); } catch (e) {} };
  const vraag = async (pad, body) => { const r = await fetch(basis + pad, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: { apikey: SPIRITUAL.sleutel, 'Content-Type': 'application/json', ...(login && !body ? { Authorization: 'Bearer ' + login.token } : {}) }, body: body && JSON.stringify(body) });
    const d = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error((d && (d.error_description || d.msg || d.message)) || 'fout'), { status: r.status }); return d; };
  const neem = (d, mail) => zet({ token: d.access_token, ververs: d.refresh_token, tot: Date.now() + (d.expires_in || 3600) * 1000, id: d.user.id, mail: d.user.email || mail });
  /* zelfde regel als in Spiritual Pressure: het wachtwoord wordt van het e-mailadres gemaakt */
  const wachtwoord = async mail => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`spiritual-pressure:${mail.trim().toLowerCase()}:cloud-save`)))).map(b => b.toString(16).padStart(2, '0')).join('');
  let gezien = null;
  const lees = (o, k) => { try { return JSON.parse(o[k]); } catch (e) { return null; } };
  /* minuten van een sjabloontaak: die staan niet in totalTimeSpent */
  const sjabloon = t => t.durationMinutes > 0 ? 0 : t.templateBatchId && !t.templateCustom && /\bDS\b/i.test(t.name) || t.templateCustom ? 60 : t.templateBatchId ? Number((/(\d+)\s*min/i.exec(t.name) || [])[1] || 2) : 0;

  window.TAKEN = {
    wie: () => login && login.mail, nr: () => login && login.id,
    async in(mail) { try { neem(await vraag('/auth/v1/token?grant_type=password', { email: mail, password: await wachtwoord(mail) }), mail); gezien = null; return ''; }
      catch (e) { return e.status === 400 ? 'Met dit e-mailadres bestaat geen Spiritual Pressure-account.' : 'Geen verbinding. Probeer het zo nog eens.'; } },
    uit() { zet(null); gezien = null; },
    /* geeft de opgeslagen app-gegevens, of null als er niets nieuws is */
    async haal() {
      if (!login) return null;
      if (login.tot < Date.now() + 60000) try { neem(await vraag('/auth/v1/token?grant_type=refresh_token', { refresh_token: login.ververs }), login.mail); } catch (e) { if (e.status === 400 || e.status === 401) zet(null); return null; }
      const wie = '&user_id=eq.' + encodeURIComponent(login.id), t = await vraag('/rest/v1/cloud_saves?select=updated_at' + wie); if (!t || !t[0] || t[0].updated_at === gezien) return null;
      const d = await vraag('/rest/v1/cloud_saves?select=data,updated_at' + wie); if (!d || !d[0]) return null; gezien = d[0].updated_at; return d[0].data;
    },
    /* vergelijkt met wat al geteld is. Alleen taken die na het eerste inloggen zijn afgerond tellen mee ('@' + account = dat moment). */
    tel(save, oud) {
      const sp = JSON.parse(JSON.stringify(oud || {})); let minuten = 0, anders = false;
      const ik = '@' + login.id; if (!sp[ik]) { sp[ik] = Date.now(); anders = true; } const sinds = sp[ik];
      for (const sleutel of Object.keys(save).filter(k => k.startsWith('spiritual_pressure_profile_'))) {
        const p = lees(save, sleutel); if (!p) continue; const id = sleutel.slice(27), klaar = [...(p.tasks || []), ...(p.themeTasks || [])].filter(t => t && t.completed && t.completedAt), totaal = Number(p.totalTimeSpent) || 0, los = klaar.filter(t => sjabloon(t) > 0);
        if (!sp[id]) { sp[id] = { tot: totaal, ids: los.map(t => t.id) }; anders = true; minuten += klaar.concat((p.completedCustomMissions || []).filter(t => t && t.completedAt)).filter(t => +new Date(t.completedAt) > sinds).reduce((s, t) => s + (sjabloon(t) || Number(t.durationMinutes) || 0), 0); continue; }
        const q = sp[id]; if (totaal > q.tot) { minuten += totaal - q.tot; q.tot = totaal; anders = true; }
        for (const t of los) if (!q.ids.includes(t.id)) { q.ids.push(t.id); minuten += sjabloon(t); anders = true; } q.ids = q.ids.slice(-400);
      }
      return anders ? { sp, minuten: Math.round(minuten) } : null;
    }
  };

  /* Je tuin bewaren op je e-mailadres. Dit is een andere database dan die van Spiritual Pressure. Ook dit is een openbare sleutel. */
  const TUINEN = { url: 'https://aalqvvkjmsfxgtprtboi.supabase.co', sleutel: 'sb_publishable_1p2Rc8ZI6CEkuQybbn9-rA_kzNU653w' };
  const code = async id => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('vensterbank-tuin:' + id)))).map(b => b.toString(16).padStart(2, '0')).join('');
  const roep = async (naam, body) => { const r = await fetch(TUINEN.url + '/rest/v1/rpc/' + naam, { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(9000), headers: { apikey: TUINEN.sleutel, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw Object.assign(new Error('fout'), { status: r.status }); return r.json(); };
  window.WOLK = { haal: async (id, a) => roep('vb_tuin_haal', { p_sleutel: await code(id), p_a: a }), zet: async (id, data, a, basis) => roep('vb_tuin_zet', { p_sleutel: await code(id), p_data: data, p_a: a, p_basis: basis }),
    /* stekken geven en ruilen, zie database/post.sql */
    post: async (naam, id, body) => roep('vb_post_' + naam, { p_sleutel: await code(id), ...body }),
    /* bij vrienden door het raam kijken, zie database/vrienden.sql */
    vriend: async (naam, id, body) => roep('vb_vriend_' + naam, { p_sleutel: await code(id), ...body }) };
}
}
