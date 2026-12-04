// La liste des événements et alertes
function Journal({ journal }) {
  return (
    <section className="panneau">
      <h2>Journal des alertes</h2>
      {journal.length === 0 ? (
        <p className="explication">Aucun événement pour l'instant.</p>
      ) : (
        <ul className="journal">
          {journal.map((e) => (
            <li key={e.id}>
              <span className={'pastille pastille-' + e.type}></span>
              <span className="journal-heure">{e.heure}</span>
              {e.texte}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Journal;