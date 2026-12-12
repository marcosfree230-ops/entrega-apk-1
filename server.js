const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO_OWNER = 'marcosfree230-ops';
const REPO_NAME = 'entrega-apk-1';
const FILE_PATH = 'apk.json';
const RUTA_VERIFICADA = '/verificado-apk1';

app.use(express.static(path.join(__dirname, 'public')));

// Bloqueo de acceso directo en la raíz
app.get('/', (req, res) => {
  res.status(403).sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ruta de verificación tras completar el acortador
app.get(RUTA_VERIFICADA, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Endpoint interno que obtiene el enlace del APK desde GitHub (sin borrarlo)
app.get('/api/obtener-apk', async (req, res) => {
  const referer = req.get('Referer') || '';
  if (!referer.includes(RUTA_VERIFICADA)) {
    return res.status(403).json({ error: 'Acceso no autorizado. Completa el acortador primero.' });
  }

  try {
    const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`;
    const headers = {
      Accept: 'application/vnd.github.v3+json'
    };
    if (GITHUB_TOKEN) {
      headers.Authorization = `token ${GITHUB_TOKEN}`;
    }

    const respuesta = await axios.get(url, { headers });
    const contenido = Buffer.from(respuesta.data.content, 'base64').toString('utf8');
    const data = JSON.parse(contenido);

    if (!data.url) {
      return res.json({ sinEnlace: true });
    }

    res.json({
      nombre: data.nombre || 'Descargar APK',
      version: data.version || '',
      url: data.url
    });
  } catch (err) {
    console.error('Error en GitHub:', err.message);
    res.status(500).json({ error: 'Error al obtener el enlace de descarga.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor entrega-apk-1 corriendo en puerto ${PORT}`);
});
