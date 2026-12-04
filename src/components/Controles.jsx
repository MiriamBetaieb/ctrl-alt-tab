// Les boutons : choix de la génération + simulations
const GENERATIONS = [
  { annee: '2006', mot: 'Mesurer' },
  { annee: '2026', mot: 'Connecter' },
  { annee: '2046', mot: 'Anticiper' },
];

const EXPLICATIONS = {
  '2006': 'La balise mesure, mais personne n\'est prévenu et rien ne réagit.',
  '2026': 'Dès qu\'un seuil est franchi : alerte et ventilation renforcée.',
  '2046': 'La balise prévoit le dépassement et agit avant qu\'il arrive.',
};

function Controles({ generation, changerGeneration, simulerDepassement, arriveeGroupe }) {
  return (
    <section className="panneau">
      <h2>Génération de la balise</h2>
      <div className="generations">
        {GENERATIONS.map((g) => (
          <button
            key={g.annee}
            className={generation === g.annee ? 'actif' : ''}
            onClick={() => changerGeneration(g.annee)}
          >
            {g.annee}
            <small>{g.mot}</small>
          </button>
        ))}
      </div>
      <p className="explication">{EXPLICATIONS[generation]}</p>

      <div className="boutons">
        <button className="bouton-danger" onClick={simulerDepassement}>
          ⚠ Simuler un dépassement
        </button>
        <button onClick={arriveeGroupe}>🚌 Arrivée d'un groupe scolaire</button>
      </div>
      <p className="explication">
        Astuce : lancez le groupe scolaire en 2006, puis en 2026, puis en 2046 pour comparer.
      </p>
    </section>
  );
}

export default Controles;