import { useState } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './AuthPage.css';


export default function AuthPage({ onLoginSuccess }) {
//Se non metto lo altre pagine non possono accedervi 

  // isLogin, nomeUtente sono i nomi delle variabili. setIsLogin, setNomeUtente sono le funzioni per aggiornare lo stato delle variabili. useState(true) inizializza isLogin a true ecc..
  const [isLogin, setIsLogin] = useState(true);
  const [nomeUtente, setNomeUtente] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ruolo, setRuolo] = useState('Privato');
  const [messaggio, setMessaggio] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); // Non ricarica la pagina dopo il submit
    let url="";
    if(isLogin==true){
        url = 'http://localhost:3000/api/auth/login';
    }
    else{
        url = 'http://localhost:3000/api/auth/register';
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome_utente: nomeUtente, mail: email, password, ruolo })
    });

    //aspetta risposta del server
    const data = await response.json();

    if (response.ok && isLogin) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('utente', JSON.stringify(data.utente));
      onLoginSuccess(data.utente);
    } else {
      setMessaggio(data.messaggio || data.errore);
    }
  };

  let dicitura
  if (isLogin) {
    dicitura = "Accedi"
  } else {
    dicitura = "Registrati"
  }

  let classBtn1
  let classBtn2
  if( isLogin) {
    classBtn1 = "btn-action-active"
    classBtn2 = "btn-action "
  } else {
    classBtn1 = "btn-action "
    classBtn2 = "btn-action-active"
  }

  // 2. UI / HTML PART (JSX)
  return (
    <div className="auth-wrapper"> 
      
      <div id="circle1"></div>
      <div id="circle2"></div>

      <div className="landing-container">

        <p id="leaf-icon">🌱</p>

        <h1 id="landing-title">
          Gestione <span id="verde">Verde</span>
        </h1>

        <p className="p">
          <b>Monitora, pianifica e cura le tue attività di giardinaggio</b>
        </p>

        <div className="action-buttons">  

          <button type="button" onClick={() => setIsLogin(true)} className={classBtn1}>
            <b>Accedi</b>
          </button>

          <button type="button" onClick={() => setIsLogin(false)} className={classBtn2}>
            <b>Registrati</b>
          </button>

        </div>

        <form className="form" onSubmit={handleSubmit}>

          <input
            className="input-field"
            type="text"
            placeholder="👤 Nome utente"
            value={nomeUtente}
            onChange={(e) => setNomeUtente(e.target.value)}
            required
          />

          {!isLogin && (
            <input
            className="input-field"
            type="email"
            placeholder="📧 Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            />
            )
          }
          

          <input
            className="input-field"
            type="password"
            placeholder="🔒 Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {!isLogin && (
            <select className="input-field" id="ruolo" value={ruolo} onChange={(e) => setRuolo(e.target.value)}>
              <option value="Privato">Privato</option>
              <option value="Professionista">Professionista</option>
            </select>
          )}

          
          <button type="submit" className="btn-submit">
            {dicitura}
          </button>
        </form>
        
        <p className="msgErrore"><b>{messaggio}</b></p>
      </div>
    </div>
  );
}
