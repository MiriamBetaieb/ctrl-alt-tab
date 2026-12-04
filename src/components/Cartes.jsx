// Les petites cartes avec les valeurs en direct
function Carte({ titre, valeur, unite, detail, alerte }) {
  return (
    <div className={'carte ' + (alerte ? 'carte-alerte' : '')}>
      <div className="carte-titre">{titre}</div>
      <div className="carte-valeur">
        {valeur} <small>{unite}</small>
      </div>
      <div className="carte-detail">{detail}</div>
    </div>
  );
}

function Cartes({ donnees, generation }) {
  const { mesure, ventilation, groupe } = donnees;
  const surveille = generation !== '2006';
  return (
    <div className="cartes">
      <Carte titre="CO₂" valeur={mesure.co2} unite="ppm" detail="seuil 1 000"
        alerte={surveille && mesure.co2 >= 1000} />
      <Carte titre="Visiteurs" valeur={mesure.visiteurs} unite="pers."
        detail={groupe ? 'dont un groupe de 35' : 'salle de 240 m³'} />
      <Carte titre="PM2.5" valeur={mesure.pm25} unite="µg/m³" detail="seuil OMS 15"
        alerte={surveille && mesure.pm25 >= 15} />
      <Carte titre="Ventilation" valeur={ventilation ? 'Renforcée' : 'Normale'} unite=""
        detail={ventilation ? '9 renouvellements/h' : '3 renouvellements/h'} />
    </div>
  );
}

export default Cartes;