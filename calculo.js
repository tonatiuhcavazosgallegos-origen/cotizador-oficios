// Todo en centavos para no perder dinero por redondeo.
(function (g) {
  const num = (v) => { const n = Number(String(v ?? '').replace(/[$,\s]/g, '')); return Number.isFinite(n) && n >= 0 ? n : 0; };
  const cent = (v) => Math.round((num(v) + Number.EPSILON) * 100);
  function totales(c) {
    const conceptos = (c.conceptos || []).map((x) => ({ ...x, importe: Math.round(num(x.cantidad) * cent(x.precio)) }));
    const subtotal = conceptos.reduce((s, x) => s + x.importe, 0);
    const iva = c.iva ? Math.round(subtotal * 0.16) : 0;
    const total = subtotal + iva;
    const anticipo = Math.round(total * Math.min(100, num(c.anticipo)) / 100);
    return { conceptos, subtotal, iva, total, anticipo, resto: total - anticipo };
  }
  const pesos = (c) => (c / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  const folio = (n) => 'COT-' + String(n).padStart(4, '0');
  const telefono = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length === 10 ? '52' + d : /^52\d{10}$/.test(d) ? d : ''; };
  const vence = (iso, dias) => { const [a, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d + num(dias))).toISOString().slice(0, 10); };
  function mensaje(c, negocio) {
    const t = totales(c), l = [`Hola${c.cliente ? ' ' + c.cliente : ''}, te comparto la cotización ${folio(c.numero)}${negocio ? ' de ' + negocio : ''}.`, ''];
    t.conceptos.forEach((x) => l.push(`• ${x.descripcion} (${num(x.cantidad)}): ${pesos(x.importe)}`));
    l.push('', `Total: ${pesos(t.total)}${c.iva ? ' con IVA' : ''}`);
    if (t.anticipo) l.push(`Anticipo para empezar: ${pesos(t.anticipo)}`);
    l.push(`Válida hasta: ${vence(c.fecha, c.vigencia)}`); return l.join('\n');
  }
  function errores(c) {
    const e = []; if (!String(c.cliente || '').trim()) e.push('Escribe el nombre del cliente.');
    if (!(c.conceptos || []).some((x) => String(x.descripcion || '').trim() && num(x.cantidad) > 0 && cent(x.precio) > 0)) e.push('Agrega al menos un trabajo con cantidad y precio.');
    if (c.telefono && !telefono(c.telefono)) e.push('El teléfono debe tener 10 dígitos.'); return e;
  }
  // Seguimiento: a quién le toca un mensaje hoy y cuánto dinero está esperando respuesta o pago.
  const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const ESPERA = 3;
  function seguimiento(lista, hoy) {
    const s = { esperando: [], tocaHoy: [], cobrar: [], montoEsperando: 0, montoCobrar: 0, cobrado: 0, vencidas: 0 };
    (lista || []).forEach((c) => {
      const total = totales(c).total, pagado = Math.min(total, cent(c.pagado));
      if (c.estado === 'Enviada') {
        const ultimo = c.ultimoAviso || c.enviada || c.fecha, d = dias(ultimo, hoy), vencida = vence(c.fecha, c.vigencia) < hoy;
        const x = { c, total, dias: dias(c.enviada || c.fecha, hoy), vencida, avisos: num(c.avisos) };
        s.esperando.push(x); s.montoEsperando += total; if (vencida) s.vencidas++; if (d >= ESPERA) s.tocaHoy.push(x);
      }
      if (c.estado === 'Aceptada') { s.cobrado += pagado; if (total > pagado) { s.cobrar.push({ c, total, resta: total - pagado }); s.montoCobrar += total - pagado; } }
    });
    s.tocaHoy.sort((a, b) => b.total - a.total); s.cobrar.sort((a, b) => b.resta - a.resta); return s;
  }
  function mensajeSeguimiento(c, negocio, hoy) {
    const h = `Hola${c.cliente ? ' ' + c.cliente : ''}${negocio ? ', soy de ' + negocio : ''}. `, f = folio(c.numero), v = vence(c.fecha, c.vigencia);
    if (v < hoy) return h + `La cotización ${f} ya venció. ¿Todavía quieres hacer el trabajo? Si me dices que sí, te confirmo el precio de hoy.`;
    if (num(c.avisos) === 0) return h + `¿Pudiste ver la cotización ${f}? Si tienes una duda o quieres cambiar algo, dime y la ajusto.`;
    return h + `Sigo al pendiente de la cotización ${f}, válida hasta ${v}. ¿Te aparto fecha o la cierro?`;
  }
  const mensajeCobro = (c, negocio) => { const t = totales(c); return `Hola${c.cliente ? ' ' + c.cliente : ''}${negocio ? ', soy de ' + negocio : ''}. Del trabajo ${folio(c.numero)} queda pendiente ${pesos(t.total - Math.min(t.total, cent(c.pagado)))}. ¿Cuándo te queda bien liquidarlo?`; };
  g.COT = { seguimiento, mensajeSeguimiento, mensajeCobro, ESPERA, totales, pesos, folio, telefono, vence, mensaje, errores, num };
  if (typeof module !== 'undefined') module.exports = g.COT;
})(typeof window !== 'undefined' ? window : globalThis);
