// Lo único que hay que llenar para usar la página de verdad.
// Mientras un dato esté vacío, la página lo enseña como "Por llenar" y no se inventa nada.
export const agente = {
  nombre: '',        // nombre completo, como sale en la cédula
  autorizacion: '',  // tipo de autorización (por ejemplo: agente persona física)
  cedula: '',        // número de cédula de la CNSF
  vigencia: '',      // hasta cuándo vale la cédula
  domicilio: '',     // dónde trabaja
  seguro: '',        // su seguro de responsabilidad civil por errores y omisiones (obligatorio)
  aseguradoras: '',  // con cuáles tiene contrato
  whatsapp: '',      // con lada de país y sin signos: 5212221234567
  correo: '',        // para dudas de datos personales
};
