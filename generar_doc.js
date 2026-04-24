const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageNumber, PageBreak, Header, Footer
} = require('docx');
const fs = require('fs');

// ── helpers ─────────────────────────────────────────────────────
const BLUE   = '1F4E79';
const LBLUE  = 'D6E4F0';
const GRAY   = 'F2F2F2';
const WHITE  = 'FFFFFF';
const DBLUE  = '2E75B6';

const border  = { style: BorderStyle.SINGLE, size: 1, color: 'BBBBBB' };
const borders = { top: border, bottom: border, left: border, right: border };

const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 360, after: 120 },
  children: [new TextRun({ text, font: 'Arial', size: 32, bold: true, color: BLUE })]
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 240, after: 80 },
  children: [new TextRun({ text, font: 'Arial', size: 26, bold: true, color: DBLUE })]
});

const p = (text, opts = {}) => new Paragraph({
  spacing: { after: 120 },
  children: [new TextRun({ text, font: 'Arial', size: 22, ...opts })]
});

const pb = (text) => p(text, { bold: true });

const bullet = (text) => new Paragraph({
  numbering: { reference: 'bullets', level: 0 },
  spacing: { after: 60 },
  children: [new TextRun({ text, font: 'Arial', size: 22 })]
});

const num = (text, ref = 'numbers') => new Paragraph({
  numbering: { reference: ref, level: 0 },
  spacing: { after: 60 },
  children: [new TextRun({ text, font: 'Arial', size: 22 })]
});

const space = () => new Paragraph({ children: [new TextRun('')], spacing: { after: 80 } });

const headerCell = (text, w) => new TableCell({
  borders,
  width: { size: w, type: WidthType.DXA },
  shading: { fill: DBLUE, type: ShadingType.CLEAR },
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  children: [new Paragraph({
    children: [new TextRun({ text, font: 'Arial', size: 20, bold: true, color: WHITE })]
  })]
});

const cell = (text, w, shade = WHITE) => new TableCell({
  borders,
  width: { size: w, type: WidthType.DXA },
  shading: { fill: shade, type: ShadingType.CLEAR },
  margins: { top: 60, bottom: 60, left: 120, right: 120 },
  children: [new Paragraph({
    children: [new TextRun({ text, font: 'Arial', size: 20 })]
  })]
});

// ── tablas ──────────────────────────────────────────────────────
const tablaEndpoints = () => {
  const cols = [1600, 700, 2000, 2200, 860];
  const total = cols.reduce((a, b) => a + b, 0);
  const encabezado = new TableRow({
    children: [
      headerCell('Ruta', cols[0]),
      headerCell('Método', cols[1]),
      headerCell('Entrada (params/body)', cols[2]),
      headerCell('Respuesta esperada', cols[3]),
      headerCell('HTTP', cols[4]),
    ]
  });

  const filas = [
    ['/api/v1/libros',             'GET',    'query: titulo, id_autor',           'Lista de libros',               '200'],
    ['/api/v1/libros/:id',         'GET',    'params: id',                        'Libro + autor',                 '200/404'],
    ['/api/v1/libros',             'POST',   'titulo, isbn, anio, stock, id_autor','Libro creado',                 '201/400/409'],
    ['/api/v1/libros/:id',         'PUT',    'params: id, body: campos opcionales','Libro actualizado',            '200/404'],
    ['/api/v1/libros/:id',         'DELETE', 'params: id',                        'Libro eliminado',               '200/404/409'],
    ['/api/v1/autores',            'GET',    '—',                                 'Lista de autores',              '200'],
    ['/api/v1/autores/:id',        'GET',    'params: id',                        'Autor + libros',                '200/404'],
    ['/api/v1/autores',            'POST',   'nombre, correo, nacionalidad, fecha','Autor creado',                 '201/400/409'],
    ['/api/v1/autores/:id',        'PUT',    'params: id, body: campos opcionales','Autor actualizado',            '200/404'],
    ['/api/v1/autores/:id',        'DELETE', 'params: id',                        'Autor eliminado',               '200/404/409'],
    ['/api/v1/prestamos',          'GET',    'query: estado',                     'Lista de préstamos',            '200'],
    ['/api/v1/prestamos/:id',      'GET',    'params: id',                        'Préstamo + libro',              '200/404'],
    ['/api/v1/prestamos',          'POST',   'id_libro, nombre_usuario, correo, fecha_dev','Préstamo creado',      '201/400/404/409'],
    ['/api/v1/prestamos/:id/devolver','PUT', 'params: id',                        'Devolución registrada',         '200/404/409'],
  ];

  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: cols,
    rows: [
      encabezado,
      ...filas.map((f, i) => new TableRow({
        children: f.map((txt, j) => cell(txt, cols[j], i % 2 === 0 ? WHITE : GRAY))
      }))
    ]
  });
};

const tablaCasos = () => {
  const cols = [700, 3200, 2800, 2660];
  const encabezado = new TableRow({
    children: [
      headerCell('ID', cols[0]),
      headerCell('Historia de usuario', cols[1]),
      headerCell('Criterios de aceptación', cols[2]),
      headerCell('Endpoint asociado', cols[3]),
    ]
  });
  const historias = [
    ['HU01','Como bibliotecario quiero registrar un libro para tenerlo en el catálogo.',
     'Libro creado con todos los campos; ISBN único; stock ≥ 0; respuesta 201.',
     'POST /api/v1/libros'],
    ['HU02','Como usuario quiero buscar libros por título para encontrar lo que necesito.',
     'Filtro por título (parcial); lista con total; respuesta 200.',
     'GET /api/v1/libros?titulo='],
    ['HU03','Como bibliotecario quiero registrar autores para asociarlos a los libros.',
     'Autor creado; correo único; respuesta 201.',
     'POST /api/v1/autores'],
    ['HU04','Como usuario quiero ver detalle de un libro para conocer su disponibilidad.',
     'Libro con autor incluido; si no existe → 404.',
     'GET /api/v1/libros/:id'],
    ['HU05','Como bibliotecario quiero registrar un préstamo para controlar los libros prestados.',
     'Préstamo creado; disponibles decrementan; fecha devolución futura; respuesta 201.',
     'POST /api/v1/prestamos'],
    ['HU06','Como bibliotecario quiero registrar devolución para actualizar el inventario.',
     'Estado cambia a devuelto; disponibles incrementan; respuesta 200.',
     'PUT /api/v1/prestamos/:id/devolver'],
    ['HU07','Como administrador quiero eliminar libros sin préstamos activos para limpiar el catálogo.',
     'Eliminación solo si no hay préstamos activos; en caso contrario → 409.',
     'DELETE /api/v1/libros/:id'],
  ];
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: cols,
    rows: [
      encabezado,
      ...historias.map((h, i) => new TableRow({
        children: h.map((txt, j) => cell(txt, cols[j], i % 2 === 0 ? WHITE : GRAY))
      }))
    ]
  });
};

const tablaGantt = () => {
  const cols = [900, 2500, 1300, 1000, 1000, 2660];
  const encabezado = new TableRow({
    children: [
      headerCell('Fase', cols[0]),
      headerCell('Actividad', cols[1]),
      headerCell('Duración', cols[2]),
      headerCell('Inicio', cols[3]),
      headerCell('Fin', cols[4]),
      headerCell('Responsable', cols[5]),
    ]
  });
  const actividades = [
    ['F1','Identificación del proyecto y equipo',      '1 día',  '28/05','28/05','Todos'],
    ['F1','Análisis del problema y objetivos',          '2 días', '29/05','30/05','Todos'],
    ['F1','Definición de requerimientos RF/RNF',        '1 día',  '31/05','31/05','Todos'],
    ['F1','Modelo de datos y reglas de negocio',        '1 día',  '01/06','01/06','Equipo A'],
    ['F1','Casos de uso / historias de usuario',        '1 día',  '02/06','02/06','Equipo B'],
    ['F1','Diseño de endpoints (borrador) y Gantt',     '1 día',  '03/06','03/06','Todos'],
    ['F2','Contrato de API (convenciones, ejemplos)',   '2 días', '04/06','05/06','Equipo A'],
    ['F2','Diseño BD (tablas y relaciones)',            '1 día',  '06/06','06/06','Equipo B'],
    ['F3','Configuración del framework Express',        '1 día',  '07/06','07/06','Todos'],
    ['F3','Implementación entidad Autores (CRUD)',      '2 días', '08/06','09/06','Equipo A'],
    ['F3','Implementación entidad Libros (CRUD)',       '2 días', '10/06','11/06','Equipo B'],
    ['F3','Implementación entidad Préstamos',           '2 días', '12/06','13/06','Todos'],
    ['F4','Pruebas en Postman (12 requests)',           '2 días', '14/06','15/06','Todos'],
    ['F4','Pruebas de error (400, 404, 409, 500)',      '1 día',  '16/06','16/06','Todos'],
    ['F5','Redacción README y documentación final',     '1 día',  '17/06','17/06','Todos'],
    ['F5','Entrega final y revisión',                   '1 día',  '18/06','18/06','Todos'],
  ];
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: cols,
    rows: [
      encabezado,
      ...actividades.map((a, i) => new TableRow({
        children: a.map((txt, j) => cell(txt, cols[j], i % 2 === 0 ? WHITE : GRAY))
      }))
    ]
  });
};

const tablaModelo = (titulo, cols, encabezados, filas) => {
  const colW = cols;
  const total = colW.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: colW,
    rows: [
      new TableRow({ children: encabezados.map((e, i) => headerCell(e, colW[i])) }),
      ...filas.map((f, i) => new TableRow({
        children: f.map((txt, j) => cell(txt, colW[j], i % 2 === 0 ? WHITE : GRAY))
      }))
    ]
  });
};

// ── Documento ───────────────────────────────────────────────────
const doc = new Document({
  numbering: {
    config: [
      { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: 'numbers', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ]
  },
  styles: {
    default: { document: { run: { font: 'Arial', size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 32, bold: true, font: 'Arial', color: BLUE },
        paragraph: { spacing: { before: 360, after: 120 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial', color: DBLUE },
        paragraph: { spacing: { before: 240, after: 80 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1080, bottom: 1440, left: 1080 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: DBLUE } },
          children: [new TextRun({ text: 'API Biblioteca — Documento de Análisis — AWOS Unidad III', font: 'Arial', size: 18, color: '555555' })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: DBLUE } },
          children: [
            new TextRun({ text: 'Página ', font: 'Arial', size: 18, color: '888888' }),
            new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 18, color: '888888' }),
          ]
        })]
      })
    },
    children: [
      // ── Portada ──────────────────────────────────────────────
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 1440, after: 240 },
        children: [new TextRun({ text: '📚  API BIBLIOTECA', font: 'Arial', size: 56, bold: true, color: BLUE })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: 'Documento de Análisis — Fase 1', font: 'Arial', size: 32, color: DBLUE })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: 'Aplicaciones Web Orientadas a Servicios (AWOS)', font: 'Arial', size: 26, color: '444444' })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: 'Ing. Yara Sainz', font: 'Arial', size: 24, italics: true, color: '666666' })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 2000 },
        children: [new TextRun({ text: 'Versión 1.0  |  2025', font: 'Arial', size: 22, color: '999999' })]
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // ── A. IDENTIFICACIÓN ────────────────────────────────────
      h1('A. Identificación del Proyecto'),
      tablaModelo('id', [2400, 6960], ['Campo', 'Valor'], [
        ['Nombre de la API',     'API Biblioteca'],
        ['Equipo / Integrantes', 'Equipo AWOS — (completar con nombres del equipo)'],
        ['Fecha',                '2025'],
        ['Versión',              '1.0.0'],
        ['Framework elegido',    'Express.js v4.18.2'],
        ['Lenguaje',             'JavaScript — Node.js v18+'],
      ]),
      space(),

      // ── B. PROBLEMA, OBJETIVO, ALCANCE ───────────────────────
      h1('B. Problema, Objetivo y Alcance'),
      h2('1. Contexto del Problema'),
      p('Las bibliotecas pequeñas y medianas gestionan su acervo bibliográfico mediante registros físicos o en hojas de cálculo, lo que ocasiona inconsistencias en el inventario, duplicados, y dificultad para consultar la disponibilidad de libros en tiempo real. La falta de un sistema centralizado genera pérdida de información sobre préstamos activos y retrasos en la atención a los usuarios.'),
      p('Ante esta problemática, se propone desarrollar una API REST que permita administrar el catálogo de libros, el registro de autores y el control de préstamos, de manera estructurada, eficiente y accesible desde cualquier cliente web o móvil.'),
      space(),
      h2('2. Objetivo General'),
      p('Desarrollar una API REST utilizando el framework Express.js que permita gestionar el catálogo bibliográfico de una biblioteca, incluyendo el control de libros, autores y préstamos, con operaciones CRUD completas y manejo adecuado de errores.'),
      space(),
      h2('3. Objetivos Específicos'),
      num('Implementar endpoints CRUD para la entidad Libro (crear, leer, actualizar, eliminar).'),
      num('Implementar endpoints CRUD para la entidad Autor con validación de correo único.'),
      num('Implementar el flujo de préstamo: registrar préstamo, consultar estado y registrar devolución.'),
      num('Aplicar validaciones de entrada (express-validator) y manejo de errores con códigos HTTP correctos.'),
      num('Documentar la API con un README completo y una colección de pruebas en Postman.'),
      space(),
      h2('4. Alcance'),
      bullet('CRUD completo de Libros, Autores y Préstamos.'),
      bullet('Validaciones de campos: ISBN único, correo único, stock no negativo, fecha futura.'),
      bullet('Filtros por título y por estado de préstamo.'),
      bullet('Relación libro–autor incluida en respuestas de detalle.'),
      bullet('Manejo de errores con códigos HTTP estándar (400, 404, 409, 500).'),
      bullet('README completo y colección Postman con 12+ casos de prueba.'),
      space(),
      h2('5. Fuera de Alcance'),
      bullet('Autenticación / autorización (JWT, OAuth).'),
      bullet('Base de datos persistente (MySQL, PostgreSQL, MongoDB) — se usa memoria.'),
      bullet('Interfaz gráfica de usuario (frontend).'),
      bullet('Paginación avanzada y caché.'),
      bullet('Notificaciones por correo.'),
      space(),

      // ── C. REQUERIMIENTOS ─────────────────────────────────────
      h1('C. Requerimientos'),
      h2('Requerimientos Funcionales (RF)'),
      tablaModelo('rf', [900, 2200, 6260], ['ID', 'Nombre', 'Descripción'], [
        ['RF01','Listar libros',          'El sistema debe retornar todos los libros, con filtro opcional por título o autor.'],
        ['RF02','Obtener libro por ID',   'El sistema debe retornar un libro específico con los datos del autor asociado.'],
        ['RF03','Crear libro',            'El sistema debe permitir registrar un libro con ISBN único y stock ≥ 0.'],
        ['RF04','Actualizar libro',       'El sistema debe permitir modificar los datos de un libro existente.'],
        ['RF05','Eliminar libro',         'El sistema debe eliminar un libro siempre que no tenga préstamos activos.'],
        ['RF06','Listar autores',         'El sistema debe retornar todos los autores registrados.'],
        ['RF07','Crear autor',            'El sistema debe registrar un autor con correo único.'],
        ['RF08','Eliminar autor',         'El sistema debe eliminar un autor siempre que no tenga libros registrados.'],
        ['RF09','Crear préstamo',         'El sistema debe registrar un préstamo y decrementar los disponibles del libro.'],
        ['RF10','Registrar devolución',   'El sistema debe marcar un préstamo como devuelto e incrementar disponibles.'],
        ['RF11','Consultar préstamos',    'El sistema debe listar préstamos con filtro opcional por estado (activo/devuelto).'],
      ]),
      space(),
      h2('Requerimientos No Funcionales (RNF)'),
      tablaModelo('rnf', [900, 2200, 6260], ['ID', 'Categoría', 'Descripción'], [
        ['RNF01','Seguridad',         'Validación de todos los campos de entrada mediante express-validator; rechazo de valores malformados con 400.'],
        ['RNF02','Manejo de errores', 'Uso correcto de códigos HTTP: 200 OK, 201 Created, 400 Bad Request, 404 Not Found, 409 Conflict, 500 Internal Server Error.'],
        ['RNF03','JSON estándar',     'Todas las respuestas siguen la estructura: { success, mensaje/error, datos, total }.'],
        ['RNF04','Control versiones', 'Código versionado en repositorio Git; rama main con historial de commits descriptivos.'],
        ['RNF05','Rendimiento',       'Respuesta inferior a 200 ms para peticiones sobre datos en memoria.'],
        ['RNF06','Mantenibilidad',    'Arquitectura MVC: separación de rutas, controladores y lógica de datos.'],
      ]),
      space(),

      // ── D. MODELO DE DATOS ────────────────────────────────────
      h1('D. Modelo de Datos y Reglas de Negocio'),
      h2('Entidad: Libro'),
      tablaModelo('libro', [1800, 1400, 1200, 4960], ['Campo', 'Tipo', 'Requerido', 'Descripción / Regla'], [
        ['id',               'UUID',    'Sí (auto)', 'Generado automáticamente (uuid v4)'],
        ['titulo',           'String',  'Sí',        'No vacío'],
        ['isbn',             'String',  'Sí',        'Único en el sistema'],
        ['anio_publicacion', 'Integer', 'Sí',        'Entre 1000 y el año actual'],
        ['stock',            'Integer', 'Sí',        'Mayor o igual a 0'],
        ['disponibles',      'Integer', 'Auto',      'Calculado; decrece con préstamos activos'],
        ['id_autor',         'UUID',    'No',        'FK a Autor; debe existir si se envía'],
      ]),
      space(),
      h2('Entidad: Autor'),
      tablaModelo('autor', [1800, 1400, 1200, 4960], ['Campo', 'Tipo', 'Requerido', 'Descripción / Regla'], [
        ['id',               'UUID',   'Sí (auto)', 'Generado automáticamente'],
        ['nombre',           'String', 'Sí',        'No vacío'],
        ['correo',           'String', 'Sí',        'Formato email válido; único'],
        ['nacionalidad',     'String', 'Sí',        'No vacío'],
        ['fecha_nacimiento', 'Date',   'Sí',        'Formato YYYY-MM-DD'],
      ]),
      space(),
      h2('Entidad: Préstamo'),
      tablaModelo('prestamo', [1800, 1400, 1200, 4960], ['Campo', 'Tipo', 'Requerido', 'Descripción / Regla'], [
        ['id',                   'UUID',   'Sí (auto)', 'Generado automáticamente'],
        ['id_libro',             'UUID',   'Sí',        'FK a Libro; debe existir y tener disponibles > 0'],
        ['nombre_usuario',       'String', 'Sí',        'No vacío'],
        ['correo_usuario',       'String', 'Sí',        'Formato email válido'],
        ['fecha_prestamo',       'Date',   'Auto',      'Fecha actual del sistema'],
        ['fecha_devolucion',     'Date',   'Sí',        'Debe ser posterior a hoy'],
        ['fecha_devolucion_real','Date',   'Auto',      'Se registra al devolver'],
        ['estado',               'Enum',   'Auto',      'activo | devuelto'],
      ]),
      space(),
      h2('Reglas de Negocio'),
      bullet('El ISBN de un libro debe ser único en el sistema.'),
      bullet('El correo de un autor debe ser único en el sistema.'),
      bullet('El stock y los disponibles no pueden ser negativos.'),
      bullet('Solo se puede prestar un libro si tiene disponibles > 0.'),
      bullet('La fecha de devolución debe ser posterior a la fecha actual.'),
      bullet('No se puede eliminar un autor que tiene libros registrados.'),
      bullet('No se puede eliminar un libro con préstamos en estado activo.'),
      space(),

      // ── E. HISTORIAS DE USUARIO ───────────────────────────────
      new Paragraph({ children: [new PageBreak()] }),
      h1('E. Casos de Uso / Historias de Usuario'),
      tablaCasos(),
      space(),

      // ── F. ENDPOINTS ──────────────────────────────────────────
      new Paragraph({ children: [new PageBreak()] }),
      h1('F. Diseño de Endpoints'),
      p('Todos los endpoints siguen la convención: /api/v1/{recurso}'),
      p('Formato de respuesta estándar:'),
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: '{ "success": true|false, "total": N, "datos": {…}, "mensaje": "…", "error": "…" }',
          font: 'Courier New', size: 20, color: '333333' })]
      }),
      space(),
      tablaEndpoints(),
      space(),

      // ── G. GANTT ──────────────────────────────────────────────
      new Paragraph({ children: [new PageBreak()] }),
      h1('G. Diagrama de Gantt'),
      p('Planificación del proyecto en 4 semanas (estimado):'),
      space(),
      tablaGantt(),
      space(),

      // ── H. DECISIÓN DEL FRAMEWORK ─────────────────────────────
      new Paragraph({ children: [new PageBreak()] }),
      h1('H. Decisión del Framework'),
      h2('Framework elegido: Express.js v4.18.2'),
      space(),
      pb('¿Por qué Express.js? — 3 razones:'),
      num('Minimalismo y flexibilidad: Express no impone una estructura rígida, lo que permite organizar el proyecto de la manera más conveniente (MVC) sin configuración excesiva.'),
      num('Ecosistema robusto: Cuenta con miles de middlewares disponibles en npm (cors, express-validator, dotenv, uuid) que cubren las necesidades del proyecto sin reinventar la rueda.'),
      num('Amplia adopción y documentación: Es el framework Node.js más utilizado en la industria, con extensa documentación oficial, ejemplos y comunidad activa, lo que reduce la curva de aprendizaje del equipo.'),
      space(),
      pb('¿Qué aporta al proyecto?'),
      bullet('Routing: Definición clara de rutas REST con express.Router() por recurso.'),
      bullet('Middlewares: Manejo de JSON (express.json()), CORS, logger y validaciones centralizadas.'),
      bullet('Controllers: Separación de lógica de negocio en archivos independientes.'),
      bullet('Manejo de errores: Middleware global de error con firma (err, req, res, next).'),
      bullet('Variables de entorno: Integración con dotenv para configuración por ambiente.'),
      space(),
      pb('Riesgos y Mitigación:'),
      tablaModelo('riesgos', [3200, 3200, 2960], ['Riesgo', 'Impacto', 'Mitigación'], [
        ['Curva de aprendizaje en middlewares','Medio','Documentación oficial + ejemplos en README'],
        ['Sin ORM (base de datos en memoria)','Bajo — alcance del proyecto','Estructura de db.js clara; migración futura a Mongoose/Sequelize'],
        ['Sin autenticación','Medio','Documentado como fuera de alcance; arquitectura permite agregar JWT fácilmente'],
      ]),
      space(),

      // ── CIERRE ────────────────────────────────────────────────
      new Paragraph({ children: [new PageBreak()] }),
      h1('Resumen de Entregables'),
      tablaModelo('entregables', [1500, 3000, 4860], ['Fase', 'Entregable', 'Contenido'], [
        ['Fase 1','Documento de Análisis (este documento)','Identificación, objetivos, RF/RNF, modelo, historias, endpoints, Gantt, framework'],
        ['Fase 2','Contrato de API + diseño','Convenciones, ejemplos JSON, diseño BD'],
        ['Fase 3','Código fuente con Express','Estructura MVC, dependencias, rutas, controladores, servidor corriendo'],
        ['Fase 4','Colección Postman','12+ requests, casos de error (400, 404, 409)'],
        ['Fase 5','README + entrega final','Instalación, ejecución, endpoints, ejemplos, evidencias'],
      ]),
      space(),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 480, after: 120 },
        children: [new TextRun({ text: '— Fin del Documento de Análisis —', font: 'Arial', size: 22, italics: true, color: '888888' })]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('/home/claude/api-proyecto/Fase1_Documento_Analisis.docx', buf);
  console.log('DOCX generado correctamente');
});
