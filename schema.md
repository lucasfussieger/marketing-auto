ESSE DOCUMENTO CONSTA A ESTRUTURA DO BANCO DE DADOS POSTGRESQL NA PLATAFORMA NEON DATABASE SERVERLESS:

CREATE TABLE context (
    id SERIAL PRIMARY KEY,
    
    context_text TEXT NOT NULL
);


CREATE TABLE carousel (
    id SERIAL PRIMARY KEY,
    
    context_id INTEGER REFERENCES context(id),
    
    title TEXT NOT NULL,
    
    status BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE slide (
    id SERIAL PRIMARY KEY,
    
    carousel_id INTEGER REFERENCES carousel(id) ON DELETE CASCADE,
    
    slide_order INTEGER NOT NULL,
    
    body TEXT NOT NULL,
    
    image_url TEXT NOT NULL,
    
    created_at TIMESTAMP DEFAULT NOW()
);