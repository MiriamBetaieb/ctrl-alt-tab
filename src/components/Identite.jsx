// Fiche d'identité de l'objet (élément 1 du défi)
function Identite() {
  return (
    <section className="panneau identite">
      <h2>Fiche d'identité</h2>
      <p><b>Nom :</b> NEXUS 2046, la balise d'air et d'affluence.</p>
      <p><b>Ce qu'elle mesure :</b> le CO₂, les particules fines (PM2.5) et le nombre de visiteurs.</p>
      <p><b>Où :</b> au plafond de chaque salle du Musée des réussites de l'Humanité.</p>
      <p>
        <b>Pourquoi :</b> garder chaque salle respirable, protéger les œuvres et
        orienter les visiteurs sensibles (personnes âgées, en fauteuil, autistes)
        vers les salles calmes. Un musée ouvert à toutes et tous.
      </p>
      <p>
        <b>Son histoire :</b> 2006 on mesure, 2026 on connecte, 2046 on anticipe.
      </p>

      <h3>Capteurs</h3>
      <ul>
        <li><b>SCD41</b> : CO₂, température, humidité</li>
        <li><b>PMSA003I</b> : particules fines</li>
        <li><b>VL53L1X</b> : détecte les passages à la porte</li>
        <li><b>ESP32</b> : le cerveau, envoie les mesures en Wi-Fi</li>
        <li><b>Écran OLED</b> : affiche les valeurs sur la balise</li>
        <li><b>Relais + ventilateur</b> : la ventilation automatique</li>
      </ul>
    </section>
  );
}

export default Identite;