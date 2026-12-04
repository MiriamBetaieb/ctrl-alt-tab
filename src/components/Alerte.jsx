// Le bandeau qui change selon la situation (élément 4 du défi)
function Alerte({ donnees, generation }) {
  const { niveau, mesure, ventilation, anticipe, prevision } = donnees;

  if (generation === '2006') {
    return (
      <div className="alerte gris">
        <b>Génération 2006 : mesure seule.</b> Aucune alerte, aucune action.
        {mesure.co2 >= 1000 && <> La salle est pourtant à <b>{mesure.co2} ppm</b>…</>}
      </div>
    );
  }

  if (niveau === 'critique') {
    return (
      <div className="alerte rouge">
        <b>⚠ ALERTE CRITIQUE</b> : CO₂ à {mesure.co2} ppm. Ventilation renforcée
        activée, accès à la salle limité.
      </div>
    );
  }

  if (niveau === 'alerte') {
    return (
      <div className="alerte orange">
        <b>⚠ Seuil dépassé</b> : CO₂ {mesure.co2} ppm, PM2.5 {mesure.pm25} µg/m³.
        {ventilation && ' Ventilation renforcée activée automatiquement.'}
      </div>
    );
  }

  if (ventilation && generation === '2046') {
    return (
      <div className="alerte violet">
        <b>🔮 Anticipation</b> :{' '}
        {anticipe ? `sans action, 1 000 ppm aurait été atteint dans ${anticipe} min. ` : ''}
        Ventilation lancée en avance, maximum prévu : <b>{prevision?.max} ppm</b>.
      </div>
    );
  }

  return (
    <div className="alerte vert">
      <b>✓ Air sain</b> : aucune action nécessaire.
    </div>
  );
}

export default Alerte;