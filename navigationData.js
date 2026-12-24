/**
 * Sidebar navigation structure matching Section 4 of the specification.
 */

export const NAVIGATION_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    status: 'active',
    stageLabel: null,
  },
  {
    id: 'city',
    label: 'Ciudad',
    icon: 'Map',
    status: 'active',
    stageLabel: null,
  },
  {
    id: 'office',
    label: 'Oficina',
    icon: 'Building2',
    status: 'active',
    stageLabel: null,
  },
  {
    id: 'finance',
    label: 'Finanzas',
    icon: 'Landmark',
    status: 'planned',
    stageLabel: 'Etapa 2',
    summary: 'Flujo de caja, libro de transacciones en centavos enteros, alquileres, impuestos ficticios y préstamos.',
    highlights: [
      'Separación estricta entre beneficio contable, caja disponible, cuentas a cobrar y cuentas a pagar.',
      'Registro inmutable de cada movimiento económico.',
      'Devengamiento diario de salarios y liquidación mensual automática.',
    ],
  },
  {
    id: 'employees',
    label: 'Empleados',
    icon: 'Users',
    status: 'planned',
    stageLabel: 'Etapa 2',
    summary: 'Contratación de hasta 3 empleados en la oficina inicial con habilidades de Programación, Diseño, Marketing y Gestión.',
    highlights: [
      'Validación estricta de capital disponible antes de contratar.',
      'Productividad y motivación influenciadas por salario y equipamiento.',
      'Eventos de mejora de habilidades, ofertas rivales y renuncias.',
    ],
  },
  {
    id: 'products',
    label: 'Productos',
    icon: 'Package',
    status: 'planned',
    stageLabel: 'Etapa 3',
    summary: 'Desarrollo y comercialización de Software SaaS y Aplicaciones digitales en 5 fases de ciclo de vida.',
    highlights: [
      'Fases: Planificación, Desarrollo, Pruebas, Publicado y Comercialización.',
      'Ningún producto genera ingresos antes de estar publicado.',
      'Demanda determinada por calidad técnica, precio y presión competitiva.',
    ],
  },
  {
    id: 'contracts',
    label: 'Contratos',
    icon: 'FileText',
    status: 'planned',
    stageLabel: 'Etapa 3',
    summary: 'Mercado de contratos de clientes con presupuesto, dificultad, calidad mínima, fecha límite y penalizaciones por retraso.',
    highlights: [
      'Asignación de empleados a entregas con vencimiento estricto.',
      'Riesgos reales de demora y cobro validado al completar calidad requerida.',
    ],
  },
  {
    id: 'market',
    label: 'Mercado',
    icon: 'TrendingUp',
    status: 'planned',
    stageLabel: 'Etapa 3',
    summary: 'Evolución de demanda, cuota de mercado y gráficos históricos conectados con Recharts.',
    highlights: [
      'Seguimiento de cuota de mercado entre tu empresa y los 3 rivales.',
      'Impacto directo de eventos económicos (crisis, picos de demanda, impuestos).',
    ],
  },
  {
    id: 'rivals',
    label: 'Empresas rivales',
    icon: 'Swords',
    status: 'planned',
    stageLabel: 'Etapa 3',
    summary: 'Tres competidores autónomos basados en reglas y probabilidades deterministas: NovaCore Labs, Apex Dynamics y ByteValue Corp.',
    highlights: [
      'Perfiles diferenciados: Innovador, Agresivo y Económico.',
      'Toman decisiones periódicas de contratación, productos y precios sin generar dinero arbitrario.',
    ],
  },
  {
    id: 'rnd',
    label: 'Investigación y desarrollo',
    icon: 'FlaskConical',
    status: 'locked',
    stageLabel: 'Futuro',
    summary: 'Módulo reservado para futuras expansiones post-MVP: patentes, arquitectura propia y tecnologías avanzadas.',
    highlights: [
      'Bloqueado inicialmente según la hoja de ruta del proyecto.',
    ],
  },
];
