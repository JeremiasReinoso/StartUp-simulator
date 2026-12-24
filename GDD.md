# Startup Simulator — Game Design Document (GDD)

## 1. Visión general
**Startup Simulator** es un simulador empresarial single-player de estética **pixel art isométrica detallada**, ejecutado íntegramente de forma local en el navegador o como aplicación de escritorio con Tauri 2.

El jugador comienza con una oficina inicial pequeña, equipamiento básico y un capital inicial ficticio de **$25.000,00**. Su objetivo es construir una compañía tecnológica sostenible, gestionar su caja, contratar talento, cumplir contratos, lanzar productos SaaS y aplicaciones digitales, y competir frente a empresas rivales autónomas.

## 2. Pilares de diseño
1. **Consecuencias reales**: cada decisión (contratar, equipar, aceptar contratos, fijar precios) impacta de manera tangible en flujo de caja, productividad y posición competitiva.
2. **Simulación desacoplada y determinista**: el motor corre por días de juego independientemente de los FPS y usa un generador pseudoaleatorio con semilla reproducible.
3. **Ciudad viva isométrica**: cuatro distritos urbanos (Tecnológico, Comercial, Industrial y Residencial) con tráfico, peatones, sedes rivales y una oficina interior interactiva.
4. **Claridad financiera**: interfaz oscura moderna inspirada en herramientas ejecutivas y simuladores Tycoon clásicos, sin sobrecarga visual.

## 3. Estructura del mundo (MVP)
- **Zona Tecnológica**: aloja la oficina inicial del jugador, torres tecnológicas de futura expansión y las sedes de NovaCore Labs y Apex Dynamics.
- **Zona Comercial**: centro de negocios, coworking generador de contratos, comercios locales y sede de ByteValue Corp.
- **Zona Industrial**: datacenters locales, proveedores de equipamiento y respaldo energético.
- **Zona Residencial**: apartamentos, viviendas y parques urbanos donde reside la fuerza laboral local.

## 4. Oficina inicial interactiva
- Capacidad inicial: **3 empleados** (puestos claramente marcados).
- Equipamiento inicial con efectos reales:
  - Estación de trabajo inicial (+10% productividad base).
  - Silla ergonómica estándar (+5% motivación base).
  - Rack local de desarrollo (+5% estabilidad en pruebas).
  - Estación de café (+3% motivación diaria).
  - Pizarra Kanban para seguimiento de entregas.

## 5. Empresas rivales del MVP
| Empresa | Estrategia | Enfoque competitivo |
| :--- | :--- | :--- |
| **NovaCore Labs** | Innovador | Alta calidad técnica, precios medios-altos, fuerte reputación. |
| **Apex Dynamics** | Agresivo | Expansión rápida, captura agresiva de cuota de mercado. |
| **ByteValue Corp** | Económico | Volumen y precios bajos para clientes sensibles al costo. |
