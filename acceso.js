// Revisa el código en el equipo del cliente, sin servidor. Es un candado sencillo: alguien técnico podría saltarlo.
const ACCESO = {
  async revisa(codigo, hoy, llave) {
    try {
      const [p, f] = String(codigo).trim().split('.'), de = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      const k = await crypto.subtle.importKey('jwk', llave || LLAVE, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, de(f), new TextEncoder().encode(p))) return null;
      const d = JSON.parse(new TextDecoder().decode(de(p))); return d.vence >= hoy ? d : null;
    } catch (e) { return null; }
  }
};
if (typeof module !== 'undefined') module.exports = ACCESO;
