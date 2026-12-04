// Jauge demi-cercle du CO₂ (de 400 à 2000 ppm)
const LONGUEUR = 251.33; // longueur de l'arc (π × 80)

function Jauge({ co2, couleur }) {
  const part = Math.min(1, Math.max(0, (co2 - 400) / 1600));
  return (
    <svg viewBox="0 0 200 120" className="jauge">
      <path d="M20 105 A80 80 0 0 1 180 105" className="jauge-fond" />
      <path
        d="M20 105 A80 80 0 0 1 180 105"
        className="jauge-valeur"
        stroke={couleur}
        strokeDasharray={LONGUEUR}
        strokeDashoffset={LONGUEUR * (1 - part)}
      />
      <text x="100" y="92" className="jauge-texte">{co2}</text>
      <text x="100" y="112" className="jauge-unite">ppm de CO₂</text>
    </svg>
  );
}

export default Jauge;