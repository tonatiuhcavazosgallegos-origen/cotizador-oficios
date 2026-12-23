// Lo único que se cambia para abrir o cerrar la venta.
// Aquí NO va ningún número de cuenta: los datos de transferencia se dan por WhatsApp.
const CONFIG = {
  ventaAbierta: true,   // abierta por el dueño 2026-12-21: cobro por WhatsApp (BBVA) y Mercado Pago cuando exista el link
  linkPago: '',      // enlace de pago de Mercado Pago del plan Pro, lo crea el dueño
  linkPaquete: '',   // enlace de Mercado Pago del Paquete PRO ($590), cuando exista
  whatsapp: '524181583827',  // dado por el dueño 2026-12-21, para pagos por transferencia BBVA
  precio: 390, precioDespues: 499,           // aprobado por el dueño 2026-12-21
  paquete: 590, paqueteSuelto: 684,          // 2026-12-22: Pro $390 + Costos Claros $197 + Cobra Sin Pena $97
  devolucion: 'Si en los primeros 7 días no te sirve, escríbenos y te devolvemos tu pago completo. Sin preguntas.'  // dueño 2026-12-21; se aplica también al Paquete
};
