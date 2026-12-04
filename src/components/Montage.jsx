// Le vrai circuit électronique conçu par Maram dans Mokxi
const BRANCHEMENTS = [
  { composant: 'SCD41 (CO₂)', branchement: 'SDA → D21 · SCL → D22 · 3,3 V' },
  { composant: 'VL53L1X (passages)', branchement: 'SDA → D21 · SCL → D22 · 3,3 V' },
  { composant: 'PMSA003I (particules)', branchement: 'SDA → D21 · SCL → D22 · 5 V' },
  { composant: 'Écran OLED', branchement: 'SDA → D21 · SCL → D22 · 3,3 V' },
  { composant: 'Relais', branchement: 'IN → D25 · VCC → 5 V' },
  { composant: 'Ventilateur', branchement: 'via le relais (COM → NO)' },
];

function Montage() {
  return (
    <section className="panneau montage">
      <h2>Le vrai montage</h2>
      <p className="explication">
        Ce jumeau numérique simule un vrai circuit, conçu dans le simulateur Mokxi.
        Il pourrait être fabriqué au fablab myDiL de l'EPSI.
      </p>

      <img src="/montage.png" alt="Circuit électronique de la balise NEXUS 2046" />

      <table>
        <thead>
          <tr>
            <th>Composant</th>
            <th>Branchement</th>
          </tr>
        </thead>
        <tbody>
          {BRANCHEMENTS.map((b) => (
            <tr key={b.composant}>
              <td>{b.composant}</td>
              <td>{b.branchement}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="explication">
        Tous les capteurs partagent le même bus I2C (broches 21 et 22).
        En génération 2046, l'ESP32 calcule la tendance du CO₂ et allume
        le ventilateur avant que le seuil de 1 000 ppm soit atteint.
      </p>
    </section>
  );
}

export default Montage;