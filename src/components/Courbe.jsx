// La courbe du CO₂ en direct, dessinée en SVG (élément 3 du défi)
import { heureDe, SEUILS } from '../simulation/useNexus';

const L = 640, H = 240;
const MARGE = { gauche: 46, droite: 12, haut: 12, bas: 28 };

function Courbe({ historique, prevision }) {
  const points = [...historique, ...(prevision ? prevision.points : [])];
  const xMin = historique[0].minute;
  const xMax = historique[historique.length - 1].minute + 20;
  const yMin = 400;
  const yMax = Math.ceil(Math.max(1600, ...points.map((p) => p.co2)) / 200) * 200;

  // Convertit une minute / une valeur en position sur le dessin
  const x = (minute) => MARGE.gauche + ((minute - xMin) / (xMax - xMin)) * (L - MARGE.gauche - MARGE.droite);
  const y = (co2) => H - MARGE.bas - ((co2 - yMin) / (yMax - yMin)) * (H - MARGE.haut - MARGE.bas);
  const tracer = (liste) => liste.map((p) => `${x(p.minute).toFixed(1)},${y(p.co2).toFixed(1)}`).join(' ');

  const dernier = historique[historique.length - 1];
  const graduationsY = [];
  for (let v = yMin; v <= yMax; v += 400) graduationsY.push(v);
  const graduationsX = [];
  for (let m = Math.ceil(xMin / 15) * 15; m <= xMax; m += 15) graduationsX.push(m);

  return (
    <svg viewBox={`0 0 ${L} ${H}`} className="courbe">
      {graduationsY.map((v) => (
        <g key={v}>
          <line x1={MARGE.gauche} x2={L - MARGE.droite} y1={y(v)} y2={y(v)} className="grille" />
          <text x={MARGE.gauche - 6} y={y(v) + 4} className="axe" textAnchor="end">{v}</text>
        </g>
      ))}
      {graduationsX.map((m) => (
        <text key={m} x={x(m)} y={H - 8} className="axe" textAnchor="middle">{heureDe(m)}</text>
      ))}

      {/* Les seuils */}
      <line x1={MARGE.gauche} x2={L - MARGE.droite} y1={y(SEUILS.co2Alerte)} y2={y(SEUILS.co2Alerte)} className="seuil-orange" />
      <line x1={MARGE.gauche} x2={L - MARGE.droite} y1={y(SEUILS.co2Critique)} y2={y(SEUILS.co2Critique)} className="seuil-rouge" />

      {/* La mesure */}
      <polygon
        points={`${x(historique[0].minute)},${y(yMin)} ${tracer(historique)} ${x(dernier.minute)},${y(yMin)}`}
        className="zone-mesure"
      />
      <polyline points={tracer(historique)} className="ligne-mesure" />

      {/* La prévision (génération 2046) */}
      {prevision && <polyline points={tracer([dernier, ...prevision.points])} className="ligne-prevision" />}

      <circle cx={x(dernier.minute)} cy={y(dernier.co2)} r="4" className="point-actuel" />
    </svg>
  );
}

export default Courbe;