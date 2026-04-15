const express = require('express');
const cors = require('cors');
const puppeteer = require('puppeteer');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('🟢 Motor da Pousada está Online!'));

app.post('/api/cotar', async (req, res) => {
    const { dataEntrada, dataSaida } = req.body;
    console.log(`🔎 Cotando: ${dataEntrada} até ${dataSaida}`);

    let browser;
    try {
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
        const page = await browser.newPage();
        
        // URL formatada para o Bukly da Pousada do Conde
        const url = `https://pousadadoconde.bukly.com/pt-br/hotel/${dataEntrada}/${dataSaida}`;
        await page.goto(url, { waitUntil: 'networkidle2' });

        // Aqui o robô lê a tela. Vamos usar seletores comuns do Bukly
        const resultados = await page.evaluate(() => {
            let dados = [];
            // O Bukly geralmente usa classes como .room-card ou similares
            document.querySelectorAll('.room-card-content').forEach(card => {
                let nome = card.querySelector('h3')?.innerText;
                let preco = card.querySelector('.price-value')?.innerText;
                if(nome && preco) dados.push({ quarto: nome, valor: preco });
            });
            return dados;
        });

        await browser.close();
        res.json({ sucesso: true, quartos: resultados });
    } catch (e) {
        if (browser) await browser.close();
        res.status(500).json({ erro: e.message });
    }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`🚀 Rodando na porta ${PORT}`));