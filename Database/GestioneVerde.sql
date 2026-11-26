CREATE DATABASE IF NOT EXISTS gestione_verde;
USE gestione_verde;

CREATE TABLE Utente (
    id_utente INT AUTO_INCREMENT PRIMARY KEY,
    nome_utente VARCHAR(255) NOT NULL UNIQUE,
    mail VARCHAR(255),
    password VARCHAR(255) NOT NULL,
    ruolo ENUM('Privato', 'Professionista') NOT NULL
);

CREATE TABLE Cliente (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nome_cliente VARCHAR(255) NOT NULL,
    cognome_cliente VARCHAR(255) NOT NULL,
    mail_cliente VARCHAR(255),
    telefono_cliente VARCHAR(20),
    via VARCHAR(255) NOT NULL,
    civico VARCHAR(20),
    citta VARCHAR(255) NOT NULL,
    cap VARCHAR(10) NOT NULL,
    id_utente INT NOT NULL,
    FOREIGN KEY (id_utente) REFERENCES Utente(id_utente) ON DELETE CASCADE
);

CREATE TABLE Zona (
    id_zona INT AUTO_INCREMENT PRIMARY KEY,
    nome_zona VARCHAR(255) NOT NULL,
    descrizione TEXT,
    superficie_mq DECIMAL(10, 2),
    esposizione_solare varchar(50),
    id_utente INT NOT NULL,
    tipo_vegetazione VARCHAR(50),
    id_cliente INT NULL,
    FOREIGN KEY (id_utente) REFERENCES Utente(id_utente) ON DELETE CASCADE,
    FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente) ON DELETE CASCADE
);

CREATE TABLE Attrezzo (
    id_attrezzo INT AUTO_INCREMENT PRIMARY KEY,
    nome_attrezzo VARCHAR(255) NOT NULL,
    stato ENUM('Disponibile', 'In Manutenzione', 'Guasto') NOT NULL DEFAULT 'Disponibile',
    note TEXT,
    id_utente INT NOT NULL,
    FOREIGN KEY (id_utente) REFERENCES Utente(id_utente) ON DELETE CASCADE
);

CREATE TABLE Task (
    id_task INT AUTO_INCREMENT PRIMARY KEY,
    titolo VARCHAR(255) NOT NULL,
    descrizione TEXT,
    categoria VARCHAR(50) NOT NULL DEFAULT 'Manutenzione Ordinaria',
    data_programmata DATE NOT NULL,
    periodicita INT NULL,
    stato ENUM('Da fare', 'In corso', 'Completato') NOT NULL DEFAULT 'Da fare',
    giorni_maturazione INT,
    data_raccolta_prevista DATE,
    id_zona INT NOT NULL,
    FOREIGN KEY (id_zona) REFERENCES Zona(id_zona) ON DELETE CASCADE
);

CREATE TABLE Necessita (
    id_task INT NOT NULL,
    id_attrezzo INT NOT NULL,
    PRIMARY KEY (id_task, id_attrezzo),
    FOREIGN KEY (id_task) REFERENCES Task(id_task) ON DELETE CASCADE,
    FOREIGN KEY (id_attrezzo) REFERENCES Attrezzo(id_attrezzo) ON DELETE CASCADE
);
