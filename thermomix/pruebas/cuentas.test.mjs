import test from 'node:test'; import assert from 'node:assert/strict';
import { cuenta, veredicto, enPalabras, mensajeDemostracion, mensajeCuenta, ligaWhatsApp, pesos } from '../js/cuentas.js';
const base = { precio: 34900, veces: 4, gasto: 420, cocinas: 2, casa: 150 };
test('la cuenta de ejemplo: 2 × 270 × 52/12 = 2,340 al mes, 15 meses', () => { const r = cuenta(base); assert.equal(Math.round(r.ahorro), 2340); assert.equal(r.meses, 15); });
test('si cocinar cuesta igual o más que pedir, nunca se paga', () => { assert.equal(cuenta({ ...base, casa: 420 }).meses, null); assert.equal(cuenta({ ...base, casa: 600 }).meses, null); assert.equal(veredicto(cuenta({ ...base, casa: 600 })).conviene, false); });
test('no se pueden cocinar más comidas de las que se piden', () => { assert.equal(cuenta({ ...base, cocinas: 9 }).cambia, 4); assert.equal(cuenta({ ...base, veces: 0 }).meses, null); });
test('la página dice que no conviene cuando tarda más de 5 años', () => { const v = veredicto(cuenta({ ...base, cocinas: 1, gasto: 200, casa: 100 })); assert.equal(v.conviene, false); assert.match(v.texto, /no te conviene/); });
test('el corte de la garantía es a los 24 meses', () => { assert.match(veredicto({ meses: 24, ahorro: 1 }).texto, /antes de que termine/); assert.match(veredicto({ meses: 25, ahorro: 1 }).texto, /sin garantía/); });
test('los meses se leen bien', () => { assert.equal(enPalabras(1), '1 mes'); assert.equal(enPalabras(24), '24 meses'); assert.equal(enPalabras(25), '2 años y 1 mes'); assert.equal(enPalabras(36), '3 años'); assert.equal(enPalabras(400), 'Más de 20 años'); });
test('mensaje de demostración completo y mínimo', () => {
  assert.equal(mensajeDemostracion({ nombre: ' Laura ', platillos: ['risotto', 'pan casero', 'nieve'], personas: 5, dia: 'el sábado', hora: 'en la tarde', colonia: 'Centro.' }), 'Hola, Alonso. Soy Laura. Quiero ver la Thermomix TM7 en acción. Se me antoja: risotto, pan casero y nieve. Somos 5. Me queda bien el sábado en la tarde. Estoy en Centro.');
  assert.equal(mensajeDemostracion({}), 'Hola, Alonso. Quiero ver la Thermomix TM7 en acción. Somos 4.');
});
test('la liga de WhatsApp limpia el número y codifica acentos y símbolos', () => { const l = ligaWhatsApp('+52 (442) 555-0100', '¿Sí & no?'); assert.equal(l, 'https://wa.me/524425550100?text=%C2%BFS%C3%AD%20%26%20no%3F'); assert.equal(ligaWhatsApp('', 'a'), 'https://wa.me/?text=a'); });
test('mensaje de la cuenta', () => { assert.match(mensajeCuenta(base), /4 veces por semana, gasto \$420 cada vez y cocinaría 2\. Se pagaría en 15 meses/); assert.equal(pesos(34900), '$34,900'); });
