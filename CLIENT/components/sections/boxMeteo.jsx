import { useEffect, useState } from 'react';
import "./boxMeteo.css"


const CITTA_ITALIA = [
  { id: 'roma', nome: 'Roma', lat: 41.9028, lon: 12.4964 },
  { id: 'milano', nome: 'Milano', lat: 45.4642, lon: 9.19 },
  { id: 'napoli', nome: 'Napoli', lat: 40.8518, lon: 14.2681 },
  { id: 'torino', nome: 'Torino', lat: 45.0703, lon: 7.6869 },
  { id: 'palermo', nome: 'Palermo', lat: 38.1157, lon: 13.3615 },
  { id: 'genova', nome: 'Genova', lat: 44.4056, lon: 8.9463 },
  { id: 'bologna', nome: 'Bologna', lat: 44.4949, lon: 11.3426 },
  { id: 'firenze', nome: 'Firenze', lat: 43.7696, lon: 11.2558 },
  { id: 'bari', nome: 'Bari', lat: 41.1171, lon: 16.8719 },
  { id: 'catania', nome: 'Catania', lat: 37.5079, lon: 15.083 },
  { id: 'venezia', nome: 'Venezia', lat: 45.4408, lon: 12.3155 },
  { id: 'verona', nome: 'Verona', lat: 45.4384, lon: 10.9916 },
  { id: 'parma', nome: 'Parma', lat: 44.8015, lon: 10.3279 },
  { id: 'cagliari', nome: 'Cagliari', lat: 39.2238, lon: 9.1217 },
];



export default function BoxMeteo({ lat = -20.1609, lon = 57.5012 }) {
  const [meteo, setMeteo] = useState(null);
  const [errore, setErrore] = useState('');
  const [cittaId, setCittaId] = useState('');
  const [caricamento, setCaricamento] = useState(false);

  const cittaCorrente =
    CITTA_ITALIA.find((c) => c.id === cittaId) || CITTA_ITALIA[0];



  useEffect(() => {
    const caricaMeteo = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch(`http://localhost:3000/api/meteo?lat=${cittaCorrente.lat}&lon=${cittaCorrente.lon}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();

        if (!res.ok) {
          setErrore(data.errore || 'Errore caricamento meteo');
          return;
        }

        setMeteo(data.attuale);
      } catch (err) {
        console.error(err);
        setErrore('Errore di rete durante il caricamento meteo');
      }
    };

    caricaMeteo();
  }, [cittaCorrente.lat, cittaCorrente.lon]);

  if (errore) return <p className="errore">{errore}</p>;
  if (!meteo) return <p>Caricamento meteo...</p>;

  let consiglio;
  let favorevole=0;
  if(meteo.precipitation>1 || meteo.temperature_2m<4 || meteo.wind_speed_10m>20 || (meteo.relative_humidity_2m>85 && meteo.temperature_2m<18)){
    consiglio="⚡️ CONDIZIONI SFAVOREVOLI, sospendere irrigazione e tagli. ";
  }
  else{
    consiglio="☘️ CONDIZIONI OTTIMALI, continuare con irrigazione e tagli.";
    favorevole=1;
  }

  return (
    <div className='container-tot-meteo'>
        <div className="box-meteo">

            <h4 className='citta'>🌦️ {cittaCorrente.nome}: {meteo.temperature_2m} °C</h4>

            <div className='container-data-meteo'>
                <p className='meteo-data'>🌧️ Pioggia attuale: <strong>{meteo.precipitation} mm</strong></p>
                <p className='meteo-data'>💧 Umidità: <strong>{meteo.relative_humidity_2m}%</strong></p>
                <p className='meteo-data'>💨 Vento: <strong>{meteo.wind_speed_10m} km/h</strong></p>
            </div>

            <label className="select-citta">
                <b>Città: </b>
                <select
                className="input"
                value={cittaId}
                onChange={(e) => setCittaId(e.target.value)}
                >
                {CITTA_ITALIA.map((citta) => (
                    <option key={citta.id} value={citta.id}>
                    {citta.nome}
                    </option>
                ))}
                </select>
            </label>

            
        </div>

        <div className='box-condizione'>
          <p className={favorevole==1 ? "favorevole" : "sfavorevole" }><b>{consiglio}</b></p>
        </div>

    </div>
  );
}