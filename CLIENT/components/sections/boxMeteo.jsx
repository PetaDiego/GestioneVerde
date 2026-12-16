import { useEffect, useState } from 'react';

export default function BoxMeteo({ lat = -20.1609, lon = 57.5012 }) {
  const [meteo, setMeteo] = useState(null);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    const caricaMeteo = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch(`http://localhost:3000/api/meteo?lat=${lat}&lon=${lon}`, {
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
  }, [lat, lon]);

  if (errore) return <p className="errore">{errore}</p>;
  if (!meteo) return <p>Caricamento meteo...</p>;

  return (
    <div className="box-meteo">
      <p>Temperatura: <strong>{meteo.temperature_2m} °C</strong></p>
      <p>Pioggia attuale: <strong>{meteo.precipitation} mm</strong></p>
      <p>Umidità: <strong>{meteo.relative_humidity_2m}%</strong></p>
      <p>Vento: <strong>{meteo.wind_speed_10m} km/h</strong></p>
    </div>
  );
}