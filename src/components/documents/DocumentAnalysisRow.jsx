import Icon from '../ui/Icon.jsx';
import './DocumentAnalysisRow.css';

const IMAGENES = import.meta.glob('../../assets/docs/*.png', { eager: true, import: 'default' });

const obtenerImagen = (archivo) => {
  if (!archivo) return null;
  const entrada = Object.entries(IMAGENES).find(([ruta]) => ruta.endsWith(`/${archivo}`));
  return entrada ? entrada[1] : null;
};

const ESTILO_POR_FASE = {
  pendiente: { icono: null, clase: 'fase--pendiente' },
  analizando: { icono: 'scan', clase: 'fase--analizando' },
  leido: { icono: 'check', clase: 'fase--leido' },
  ok: { icono: 'checkCircle', clase: 'fase--ok' },
  alerta: { icono: 'alertCircle', clase: 'fase--alerta' },
  error: { icono: 'xCircle', clase: 'fase--error' },
};

const ETIQUETA_POR_FASE = {
  analizando: 'Analizando…',
  leido: 'Leído',
  ok: 'Aprobado',
  alerta: 'Aprobado con alerta',
  error: 'Rechazado',
};

const MENSAJE_VEREDICTO = {
  ok: 'Todas las reglas se cumplen.',
  alerta: 'Se aprueba el documento, pero se informa un mensaje de alerta.',
  error: 'Se marca como "No Aportado" y se solicita el reaporte del documento.',
};

const ICONO_REGLA = { ok: 'checkCircle', alerta: 'alertCircle', error: 'xCircle' };

// Quita el prefijo "Documento · " del título de la regla: ya está dentro de la tarjeta del documento.
const nombreRegla = (titulo) => titulo.split(' · ').slice(1).join(' · ') || titulo;

function ReglaItem({ regla, fase }) {
  const analizando = fase === 'analizando';
  const resuelta = fase === regla.estado;

  return (
    <li className={`analysis-rule analysis-rule--${resuelta ? regla.estado : analizando ? 'analizando' : 'pendiente'}`}>
      <span className="analysis-rule__icon">
        {analizando ? (
          <span className="analysis-rule__spinner" aria-hidden="true" />
        ) : resuelta ? (
          <Icon nombre={ICONO_REGLA[regla.estado]} size={15} strokeWidth={2.4} />
        ) : (
          <span className="analysis-rule__dot" aria-hidden="true" />
        )}
      </span>
      <span className="analysis-rule__text">
        <strong>{nombreRegla(regla.titulo)}</strong>
        <span>{resuelta ? regla.detalle : analizando ? 'Verificando…' : 'En espera'}</span>
      </span>
    </li>
  );
}

// Una tarjeta por documento, con los tres pasos del motor:
// 1) lo que leyó la IA, 2) las reglas cruzadas contra el API, 3) el veredicto.
export default function DocumentAnalysisRow({
  documento,
  archivoMostrado,
  fase,
  lectura,
  reglas = [],
  fasesReglas = {},
  veredicto = null,
}) {
  const imagen = obtenerImagen(archivoMostrado);
  const estilo = ESTILO_POR_FASE[fase] ?? ESTILO_POR_FASE.pendiente;
  const mostrarReglas = lectura && reglas.length > 0;

  return (
    <div className={`analysis-row ${estilo.clase}`}>
      <div className="analysis-row__thumb">
        {imagen ? (
          <img src={imagen} alt={documento.etiqueta} />
        ) : (
          <div className="analysis-row__thumb-placeholder">
            <Icon nombre={documento.icono} size={20} />
          </div>
        )}
        {fase === 'analizando' && <span className="analysis-row__scanline" aria-hidden="true" />}
      </div>

      <div className="analysis-row__body">
        <div className="analysis-row__head">
          <span className="analysis-row__label">{documento.etiqueta}</span>
          {estilo.icono && (
            <span className={`analysis-row__badge analysis-row__badge--${fase}`}>
              <Icon nombre={estilo.icono} size={13} strokeWidth={2.4} />
              {ETIQUETA_POR_FASE[fase]}
            </span>
          )}
        </div>

        {lectura ? (
          <div className="analysis-row__step">
            <p className="analysis-row__step-title">
              <span>1</span> Lo que leyó LISA
            </p>
            <dl className="analysis-row__fields">
              {lectura.campos.map((campo) => (
                <div key={campo.etiqueta} className="analysis-row__field">
                  <dt>{campo.etiqueta}:</dt>
                  <dd>{campo.valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <p className="analysis-row__waiting">
            {fase === 'analizando' ? 'Leyendo documento con OCR…' : 'En espera de análisis'}
          </p>
        )}

        {mostrarReglas && (
          <div className="analysis-row__step">
            <p className="analysis-row__step-title">
              <span>2</span> Reglas cruzadas con el API
            </p>
            <ul className="analysis-row__rules">
              {reglas.map((regla) => (
                <ReglaItem key={regla.id} regla={regla} fase={fasesReglas[regla.id]} />
              ))}
            </ul>
          </div>
        )}

        {veredicto && (
          <p className={`analysis-row__veredicto analysis-row__veredicto--${veredicto}`}>
            <span>3</span> {ETIQUETA_POR_FASE[veredicto]}: {MENSAJE_VEREDICTO[veredicto]}
          </p>
        )}
      </div>
    </div>
  );
}
