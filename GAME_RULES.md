# Startup Simulator — Reglas Económicas y de Simulación

## 1. Unidad monetaria y precisión
- Todo valor monetario se almacena internamente como **número entero seguro en centavos ficticios** (`1 unidad = 100 centavos`).
- Ejemplo: `$25.000,00` se almacena como `2500000`.
- Ningún cálculo financiero utiliza aritmética flotante acumulativa.

## 2. Separación contable obligatoria
El motor económico distingue explícitamente cuatro magnitudes:
1. **Dinero disponible (`cashCents`)**: liquidez real en caja. Determina si se puede contratar, comprar equipamiento o pagar vencimientos.
2. **Beneficio contable**: ingresos devengados menos gastos devengados en el período.
3. **Ingresos pendientes de cobro (`accountsReceivableCents`)**: montos facturados o contratos completados aún no liquidados.
4. **Gastos pendientes de pago (`accountsPayableCents` / `accruedPayrollCents`)**: obligaciones devengadas (salarios acumulados, alquiler, impuestos) aún no debitadas de caja.

## 3. Reloj de simulación y pausa
- La unidad fundamental de simulación es **1 día de juego**.
- Un mes comercial equivale a **30 días** uniformes para consistencia contable y salarial.
- Velocidades soportadas:
  - `0` — Pausa (detiene por completo el reloj económico, la IA rival y el movimiento ambiental).
  - `1` — Normal (1x).
  - `2` — Rápida (2x).
  - `4` — Muy rápida (4x).
- **Invariante de pausa**: mientras `isPaused === true`, la fecha no avanza y no se produce ninguna mutación económica.

## 4. Invariantes económicos (Etapas 2 y 3)
- Ninguna empresa (ni jugador ni rivales) puede crear dinero de la nada; todo cambio de saldo exige una transacción tipada registrada en el libro mayor.
- No se permite contratar empleados sin capital suficiente para cubrir el costo inicial ni superar la capacidad de la oficina (`maxEmployees = 3` en Nivel 1).
- Los salarios se devengan diariamente (`salarioMensual / 30`) y se liquidan una sola vez al cierre de mes (día 30), sin cobros duplicados.
- Los productos atraviesan 5 estados (`Planificación → Desarrollo → Pruebas → Publicado → Comercialización`) y **nunca generan ingresos antes de `Publicado`**.
- Los contratos respetan fecha límite y calidad mínima requerida; los retrasos aplican penalizaciones reales.

## 5. Determinismo
- Toda decisión estocástica (eventos, candidatos, decisiones rivales) utiliza el PRNG determinista **Mulberry32** inicializado con la semilla de la partida (`meta.seed`) y persistido mediante `meta.rngState`.
