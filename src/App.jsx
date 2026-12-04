import './App.css';
import { useNexus } from './simulation/useNexus';
import Identite from './components/Identite';
import Controles from './components/Controles';
import Alerte from './components/Alerte';
import Jauge from './components/Jauge';
import Cartes from './components/Cartes';
import Courbe from './components/Courbe';
import Journal from './components/Journal';
import Montage from './components/Montage';

const COULEURS = { normal: '#22c55e', alerte: '#f59e0b', critique: '#ef4444' };

function App() {
  const { donnees, generation, journal, changerGeneration, simulerDepassement, arriveeGroupe } = useNexus();
  const couleur = generation === '2006' ? '#38bdf8' : COULEURS[donnees.niveau];

  return (
    <div className="page">
      <header>
        <div>
          <h1><span>NEXUS 2046</span> · Balise d'air et d'affluence</h1>
          <p className="sous-titre">Jumeau numérique · Musée des réussites de l'Humanité · Salle 1 « Énergies propres »</p>
        </div>
        <div className="horloge">
          {donnees.heure}
          <small>heure du musée</small>
        </div>
      </header>

      <main>
        <div className="colonne">
          <Controles
            generation={generation}
            changerGeneration={changerGeneration}
            simulerDepassement={simulerDepassement}
            arriveeGroupe={arriveeGroupe}
          />
          <Identite />
        </div>

        <div className="colonne">
          <Alerte donnees={donnees} generation={generation} />
          <section className="panneau mesures">
            <Jauge co2={donnees.mesure.co2} couleur={couleur} />
            <Cartes donnees={donnees} generation={generation} />
          </section>
          <section className="panneau">
            <h2>CO₂ en direct</h2>
            <Courbe historique={donnees.historique} prevision={generation === '2046' ? donnees.prevision : null} />
            <p className="legende">
              <span className="l-bleu">━ mesure</span>
              <span className="l-violet">┅ prévision 2046</span>
              <span className="l-orange">┅ seuil 1 000 ppm</span>
              <span className="l-rouge">┅ critique 1 400 ppm</span>
            </p>
          </section>
        </div>

        <div className="colonne">
          <Journal journal={journal} />
          <Montage />
        </div>
      </main>
    </div>
  );
}

export default App;