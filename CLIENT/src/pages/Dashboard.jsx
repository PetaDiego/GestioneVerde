export default function Dashboard({ utente, onLogout }) {
  return (
    <div id="dashboard">
      <h1>Dashboard</h1>
      <p>Benvenuto, {utente.nome_utente}!</p>
      <button onClick={onLogout}>Logout</button>
    </div>
  );
}