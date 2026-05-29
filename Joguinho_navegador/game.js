// 1. Configuração Inicial do Canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 600;

// ⚙️ CONTROLE DE ESTADO DO JOGO (Menu, Jogando, Pausado)
let estadoJogo = 'menu'; 

// Posições dos botões do Menu para detectar o clique do mouse
const botaoPlay = { x: 300, y: 250, w: 200, h: 50 };
const botaoExit = { x: 300, y: 330, w: 200, h: 50 };

// 2. Física Global
const gravity = 0.5;

// 3. Elementos Mágicos
const elementos = {
    fogo:  { nome: "Fogo",   cor: "#ff4d4d", magiaCor: "#ff944d", velocidade: 9 },
    agua:  { nome: "Água",   cor: "#3399ff", magiaCor: "#80bfff", velocidade: 7 },
    ar:    { nome: "Ar",     cor: "#e6ffff", magiaCor: "#ffffff", velocidade: 14 },
    luz:   { nome: "Luz",    cor: "#ffff99", magiaCor: "#ffffcc", velocidade: 11 },
    trevas:{ nome: "Trevas", cor: "#4d0099", magiaCor: "#9933ff", velocidade: 8 }
};
const listaElementos = ['fogo', 'agua', 'ar', 'luz', 'trevas'];
let indiceElementoAtual = 0;

// 4. Estrutura de Fases
const fases = [
    {
        nome: "Fase 1: As Ruínas do Ar (Fácil)",
        corFundo: "#1a1a2e",
        plataformas: [
            { x: 0, y: 550, w: 800, h: 50 },
            { x: 200, y: 430, w: 150, h: 20 },
            { x: 450, y: 320, w: 150, h: 20 },
            { x: 200, y: 200, w: 200, h: 20 }
        ],
        inimigos: [
            { x: 500, y: 280, w: 40, h: 40, vida: 20, cor: "#ff6600", nome: "Slime de Fogo", tipo: "normal", dir: 1, limiteEsq: 450, limiteDir: 580, ultimoTiro: 0 }
        ],
        portal: { x: 720, y: 470, w: 40, h: 80 }
    },
    {
        nome: "Fase 2: O Desfiladeiro Aquático (Médio)",
        corFundo: "#0f2027",
        plataformas: [
            { x: 0, y: 550, w: 200, h: 50 },
            { x: 650, y: 550, w: 150, h: 50 },
            { x: 250, y: 450, w: 100, h: 20 },
            { x: 400, y: 350, w: 100, h: 20 },
            { x: 550, y: 250, w: 120, h: 20 },
            { x: 300, y: 180, w: 100, h: 20 }
        ],
        inimigos: [
            { x: 410, y: 310, w: 40, h: 40, vida: 20, cor: "#00ffff", nome: "Broto d'Água", tipo: "normal", dir: 1, limiteEsq: 400, limiteDir: 480, ultimoTiro: 0 },
            { x: 310, y: 140, w: 40, h: 40, vida: 20, cor: "#00ffff", nome: "Broto d'Água", tipo: "normal", dir: -1, limiteEsq: 300, limiteDir: 380, ultimoTiro: 0 }
        ],
        portal: { x: 700, y: 470, w: 40, h: 80 }
    },
    {
        nome: "Fase 3: O Labirinto das Sombras (Difícil)",
        corFundo: "#200122",
        plataformas: [
            { x: 0, y: 550, w: 150, h: 50 },
            { x: 220, y: 460, w: 80, h: 20 },
            { x: 380, y: 380, w: 80, h: 20 },
            { x: 540, y: 300, w: 80, h: 20 },
            { x: 350, y: 200, w: 120, h: 20 },
            { x: 100, y: 150, w: 150, h: 20 },
            { x: 700, y: 200, w: 100, h: 400 }
        ],
        inimigos: [
            { x: 360, y: 160, w: 40, h: 40, vida: 20, cor: "#6600cc", nome: "Espectro", tipo: "normal", dir: 1, limiteEsq: 350, limiteDir: 450, ultimoTiro: 0 },
            { x: 120, y: 110, w: 40, h: 40, vida: 20, cor: "#6600cc", nome: "Sombra", tipo: "normal", dir: -1, limiteEsq: 100, limiteDir: 230, ultimoTiro: 0 }
        ],
        portal: { x: 730, y: 120, w: 40, h: 80 }
    },
    {
        nome: "Fase 4: O Confronto Celestial (BOSS FINAL)",
        corFundo: "#2a085c",
        plataformas: [
            { x: 0, y: 550, w: 150, h: 50 },
            { x: 200, y: 450, w: 80, h: 20 },
            { x: 350, y: 350, w: 80, h: 20 },
            { x: 500, y: 250, w: 80, h: 20 },
            { x: 150, y: 180, w: 500, h: 20 }, 
            { x: 700, y: 450, w: 100, h: 150 }
        ],
        inimigos: [
            { x: 350, y: 80, w: 80, h: 100, vida: 200, maxVida: 200, cor: "#ffff00", nome: "GUARDIÃO DA LUZ (BOSS)", tipo: "boss", dir: 1, limiteEsq: 160, limiteDir: 570, ultimoTiro: 0 }
        ],
        portal: { x: 730, y: 370, w: 40, h: 80 }
    }
];

let faseAtual = 0;
let plataformas = [];
let inimigos = [];
let portal = {};
let magias = [];
let tirosInimigos = [];

// 5. Objeto do Jogador
const player = {
    x: 30,
    y: 400,
    width: 32,
    height: 48,
    speed: 5,
    velocityX: 0,
    velocityY: 0,
    olhandoPara: 1,
    isGrounded: false,
    jumpForce: 12,
    jumpsLeft: 2,
    canDash: true,
    isDashing: false,
    dashCooldown: 800,
    dashDuration: 200,
    dashDirection: 1,
    dashSpeed: 14,
    elementoAtual: listaElementos[indiceElementoAtual],
    vida: 3,
    maxVida: 3,
    invulneravel: false,
    tempoInvulneravel: 0,
    piscar: true
};

const keys = { ArrowRight: false, ArrowLeft: false };

function carregarFase(numeroFase) {
    if (numeroFase >= fases.length) {
        alert("🎉 PARABÉNS! Você libertou o reino elemental e venceu o jogo!");
        faseAtual = 0;
        player.vida = 3;
        estadoJogo = 'menu'; // Volta pro menu ao vencer
        return;
    }
    
    const dados = fases[faseAtual];
    plataformas = dados.plataformas;
    inimigos = JSON.parse(JSON.stringify(dados.inimigos));
    portal = dados.portal;
    
    player.x = 30;
    player.y = 400;
    player.velocityX = 0;
    player.velocityY = 0;
    player.invulneravel = false;
    magias = [];
    tirosInimigos = [];
}

// ⌨️ Ouvintes de Teclado Atualizado (Com ESC para Pausa)
window.addEventListener("keydown", (e) => {
    // Tecla ESC funciona tanto para pausar quanto despausar
    if (e.key === "Escape") {
        if (estadoJogo === 'jogando') {
            estadoJogo = 'pausado';
        } else if (estadoJogo === 'pausado') {
            estadoJogo = 'jogando';
        }
        return; 
    }

    // Se o jogo não estiver no modo 'jogando', ignora os comandos do boneco
    if (estadoJogo !== 'jogando') return;

    if (e.key === "ArrowRight" || e.key === "d") { keys.ArrowRight = true; player.olhandoPara = 1; }
    if (e.key === "ArrowLeft" || e.key === "a") { keys.ArrowLeft = true; player.olhandoPara = -1; }
    
    if (e.key === "ArrowUp" || e.key === "w" || e.key === " ") {
        if (player.jumpsLeft > 0 && !player.isDashing) {
            player.velocityY = -player.jumpForce;
            player.jumpsLeft--;
            player.isGrounded = false;
        }
    }
    
    if (e.key === "Shift" && player.canDash && !player.isDashing) {
        player.isDashing = true;
        player.canDash = false;
        player.dashDirection = player.olhandoPara;
        setTimeout(() => { player.isDashing = false; }, player.dashDuration);
        setTimeout(() => { player.canDash = true; }, player.dashCooldown);
    }
    
    if (e.key === "e" || e.key === "E") {
        indiceElementoAtual = (indiceElementoAtual + 1) % listaElementos.length;
        player.elementoAtual = listaElementos[indiceElementoAtual];
    }
    
    if (e.key === "j" || e.key === "J" || e.key === "z" || e.key === "Z") {
        atirarMagia();
    }
});

window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowRight" || e.key === "d") keys.ArrowRight = false;
    if (e.key === "ArrowLeft" || e.key === "a") keys.ArrowLeft = false;
});

// 🖱️ Ouvinte de Cliques do Mouse (Para interagir com o Menu Inicial)
window.addEventListener("click", (e) => {
    if (estadoJogo !== 'menu') return;

    // Calcula onde o mouse clicou dentro do Canvas
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Verifica se clicou no Botão PLAY
    if (mouseX >= botaoPlay.x && mouseX <= botaoPlay.x + botaoPlay.w &&
        mouseY >= botaoPlay.y && mouseY <= botaoPlay.y + botaoPlay.h) {
        faseAtual = 0;
        player.vida = 3;
        carregarFase(faseAtual);
        estadoJogo = 'jogando'; // Inicia o jogo!
    }

    // Verifica se clicou no Botão EXIT
    if (mouseX >= botaoExit.x && mouseX <= botaoExit.x + botaoExit.w &&
        mouseY >= botaoExit.y && mouseY <= botaoExit.y + botaoExit.h) {
        // Tenta fechar a aba. Nota: navegadores só permitem fechar abas abertas via script,
        // caso contrário, vamos apenas limpar a tela ou dar um aviso.
        window.close();
        alert("Para sair, basta fechar a aba do seu navegador!");
    }
});

function atirarMagia() {
    const dadosElemento = elementos[player.elementoAtual];
    magias.push({
        x: player.olhandoPara === 1 ? player.x + player.width : player.x - 15,
        y: player.y + player.height / 2 - 5,
        width: 16,
        height: 10,
        speed: dadosElemento.velocidade * player.olhandoPara,
        cor: dadosElemento.magiaCor
    });
}

function checarColisao(rect1, rect2) {
    return rect1.x < rect2.x + rect2.w &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.h &&
           rect1.y + rect1.height > rect2.y;
}

function machucarPlayer() {
    if (player.invulneravel) return;
    
    player.vida--;
    if (player.vida <= 0) {
        alert("💥 Você foi derrotado! Voltando ao Menu...");
        estadoJogo = 'menu'; // Em vez de reiniciar direto, volta pro menu inicial
    } else {
        player.invulneravel = true;
        player.tempoInvulneravel = Date.now();
        setTimeout(() => { player.invulneravel = false; }, 3000);
    }
}

// 6. Atualização da Física (Apenas se estiver no estado 'jogando')
function update() {
    if (estadoJogo !== 'jogando') return; // Se o jogo estiver em pausa ou menu, a física congela!

    if (player.invulneravel) {
        if (Math.floor(Date.now() / 100) % 2 === 0) player.piscar = true;
        else player.piscar = false;
    } else {
        player.piscar = true;
    }

    if (player.isDashing) {
        player.velocityX = player.dashDirection * player.dashSpeed;
        player.velocityY = 0;
    } else {
        if (keys.ArrowRight) player.velocityX = player.speed;
        else if (keys.ArrowLeft) player.velocityX = -player.speed;
        else player.velocityX = 0;
        
        player.velocityY += gravity;
    }
    
    player.x += player.velocityX;
    player.y += player.velocityY;
    
    if (player.y > canvas.height) {
        machucarPlayer();
        player.x = 30;
        player.y = 400;
        player.velocityX = 0;
        player.velocityY = 0;
    }

    player.isGrounded = false;
    plataformas.forEach(plat => {
        if (player.x < plat.x + plat.w &&
            player.x + player.width > plat.x &&
            player.y + player.height >= plat.y &&
            player.y + player.height - player.velocityY <= plat.y + 10) {
            player.y = plat.y - player.height;
            player.velocityY = 0;
            player.isGrounded = true;
            player.jumpsLeft = 2;
        }
    });

    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

    const agora = Date.now();
    inimigos.forEach(ini => {
        if (ini.tipo === "normal") {
            ini.x += 1.5 * ini.dir;
            if (ini.x <= ini.limiteEsq) ini.dir = 1;
            if (ini.x >= ini.limiteDir) ini.dir = -1;

            if (agora - ini.ultimoTiro > 1800) {
                tirosInimigos.push({
                    x: ini.x + ini.w/2,
                    y: ini.y + ini.h/2,
                    w: 10, h: 10,
                    velX: ini.dir * 4,
                    velY: 0,
                    tipo: "reto",
                    cor: "#ff3333"
                });
                ini.ultimoTiro = agora;
            }
        } else if (ini.tipo === "boss") {
            ini.x += 0.8 * ini.dir;
            if (ini.x <= ini.limiteEsq) ini.dir = 1;
            if (ini.x >= ini.limiteDir) ini.dir = -1;

            if (agora - ini.ultimoTiro > 1200) {
                for (let k = -2; k <= 2; k += 2) {
                    tirosInimigos.push({
                        x: ini.x + ini.w / 2,
                        y: ini.y,
                        w: 12, h: 12,
                        velX: k,
                        velY: -12,
                        tipo: "parabolico",
                        cor: "#ffff33"
                    });
                }
                ini.ultimoTiro = agora;
            }
        }

        const pGen = { x: player.x, y: player.y, w: player.width, h: player.height, width: player.width, height: player.height };
        if (checarColisao(pGen, ini)) {
            machucarPlayer();
        }
    });

    for (let i = tirosInimigos.length - 1; i >= 0; i--) {
        let t = tirosInimigos[i];
        if (t.tipo === "parabolico") t.velY += 0.3;
        
        t.x += t.velX;
        t.y += t.velY;
        
        const pGen = { x: player.x, y: player.y, w: player.width, h: player.height, width: player.width, height: player.height };
        if (checarColisao(pGen, t)) {
            machucarPlayer();
            tirosInimigos.splice(i, 1);
            continue;
        }

        if (t.y > canvas.height || t.x < 0 || t.x > canvas.width) {
            tirosInimigos.splice(i, 1);
        }
    }

    for (let i = magias.length - 1; i >= 0; i--) {
        magias[i].x += magias[i].speed;
        let magiaDestruida = false;
        const m = magias[i];
        const mGen = { x: m.x, y: m.y, w: m.width, h: m.height, width: m.width, height: m.height };

        for (let j = inimigos.length - 1; j >= 0; j--) {
            const ini = inimigos[j];
            if (checarColisao(mGen, ini)) {
                ini.vida--;
                magiaDestruida = true;
                if (ini.vida <= 0) inimigos.splice(j, 1);
                break;
            }
        }
        if (magiaDestruida || m.x > canvas.width || m.x < 0) {
            magias.splice(i, 1);
        }
    }

    if (inimigos.length === 0) {
        const pGen = { x: player.x, y: player.y, w: player.width, h: player.height, width: player.width, height: player.height };
        if (checarColisao(pGen, portal)) {
            faseAtual++;
            carregarFase(faseAtual);
        }
    }
}

// 7. Renderização (Desenho das telas baseado no estadoJogo)
function draw() {
    // ---- TELA DO MENU PRINCIPAL ----
    if (estadoJogo === 'menu') {
        ctx.fillStyle = "#0a0a16"; // Fundo do menu super escuro
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Título do Jogo
        ctx.fillStyle = "#ffffcc";
        ctx.font = "bold 36px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#ffff99";
        ctx.fillText("ELEMENTOS DO DESTINO", canvas.width / 2, 140);
        ctx.shadowBlur = 0; // Reseta sombra

        // Desenhar Botão PLAY
        ctx.fillStyle = "#1e7e34";
        ctx.fillRect(botaoPlay.x, botaoPlay.y, botaoPlay.w, botaoPlay.h);
        ctx.strokeStyle = "#fff";
        ctx.strokeRect(botaoPlay.x, botaoPlay.y, botaoPlay.w, botaoPlay.h);
        
        ctx.fillStyle = "#fff";
        ctx.font = "bold 20px Arial";
        ctx.fillText("PLAY", botaoPlay.x + botaoPlay.w / 2, botaoPlay.y + 32);

        // Desenhar Botão EXIT
        ctx.fillStyle = "#bd2130";
        ctx.fillRect(botaoExit.x, botaoExit.y, botaoExit.w, botaoExit.h);
        ctx.strokeRect(botaoExit.x, botaoExit.y, botaoExit.w, botaoExit.h);
        
        ctx.fillStyle = "#fff";
        ctx.fillText("EXIT", botaoExit.x + botaoExit.w / 2, botaoExit.y + 32);

        // Instruções de Texto no Menu
        ctx.fillStyle = "#888";
        ctx.font = "14px Arial";
        ctx.fillText("Use o mouse para clicar nos botões.", canvas.width / 2, 450);
        ctx.fillText("Controles dentro do jogo: Setas/WASD, Shift, E, J/Z e ESC para Pausar.", canvas.width / 2, 480);
        
        ctx.textAlign = "left"; // Reseta alinhamento para o resto do jogo
        return;
    }

    // ---- TELA DO JOGO EM ANDAMENTO ----
    ctx.fillStyle = fases[faseAtual].corFundo;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Plataformas
    ctx.fillStyle = "#3e3e5e";
    plataformas.forEach(plat => {
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = "#5c5c8a";
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
        ctx.fillStyle = "#3e3e5e";
    });
    
    // Portal
    if (inimigos.length === 0) {
        ctx.fillStyle = "#00ffcc";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#00ffcc";
    } else {
        ctx.fillStyle = "#ff3333";
    }
    ctx.fillRect(portal.x, portal.y, portal.w, portal.h);
    ctx.shadowBlur = 0;

    // Inimigos
    inimigos.forEach(ini => {
        ctx.fillStyle = ini.cor;
        ctx.fillRect(ini.x, ini.y, ini.w, ini.h);
        
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px Arial";
        ctx.fillText(ini.nome, ini.x, ini.y - 20);

        let maxVidaInimigo = ini.tipo === "boss" ? 200 : 20;
        ctx.fillStyle = "#333";
        ctx.fillRect(ini.x, ini.y - 12, ini.w, 6);
        ctx.fillStyle = ini.tipo === "boss" ? "#ffcc00" : "#ff3333";
        ctx.fillRect(ini.x, ini.y - 12, (ini.w * (ini.vida / maxVidaInimigo)), 6);
    });

    // Projéteis Inimigos
    tirosInimigos.forEach(t => {
        ctx.fillStyle = t.cor;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.w/2, 0, Math.PI*2);
        ctx.fill();
    });
    
    // Jogador (com efeito de piscar/dano)
    if (player.piscar) {
        ctx.save();
        if (player.invulneravel) ctx.globalAlpha = 0.4;
        
        if (player.isDashing) ctx.fillStyle = "#00ffff"; 
        else ctx.fillStyle = elementos[player.elementoAtual].cor; 
        
        ctx.fillRect(player.x, player.y, player.width, player.height);
        
        ctx.fillStyle = "#000";
        if (player.olhandoPara === 1) ctx.fillRect(player.x + 16, player.y + 10, 14, 5);
        else ctx.fillRect(player.x, player.y + 10, 14, 5);
        
        ctx.restore();
    }

    // Magias do Jogador
    magias.forEach(m => {
        ctx.fillStyle = m.cor;
        ctx.fillRect(m.x, m.y, m.width, m.height);
    });
    
    // HUD do Jogo
    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px Arial";
    ctx.fillText(fases[faseAtual].nome, 20, 30);
    ctx.fillText(`Magia: ${elementos[player.elementoAtual].nome.toUpperCase()}`, 20, 55);

    let stringCoracoes = "";
    for(let h=0; h<player.vida; h++) stringCoracoes += "❤️ ";
    ctx.font = "18px Arial";
    ctx.fillText(`Vida: ${stringCoracoes}`, 20, 85);
    
    ctx.font = "bold 14px Arial";
    if (inimigos.length > 0) {
        ctx.fillStyle = "#ff6666";
        ctx.fillText(`🔒 Portal Fechado! Derrote os ${inimigos.length} monstros restantes.`, 20, 115);
    } else {
        ctx.fillStyle = "#66ff66";
        ctx.fillText(`🔓 Portal Aberto! Avance para a saída brilhante.`, 20, 115);
    }
    
    ctx.fillStyle = "#aaa";
    ctx.font = "12px Arial";
    ctx.fillText("Aperte [ESC] para pausar o jogo", 600, 30);

    // ---- TELA SOBREPOSTA DE PAUSA ----
    if (estadoJogo === 'pausado') {
        // Desenha uma camada preta semitransparente por cima do jogo
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Texto de Pausa
        ctx.fillStyle = "#fff";
        ctx.font = "bold 40px Arial";
        ctx.textAlign = "center";
        ctx.fillText("JOGO PAUSADO", canvas.width / 2, canvas.height / 2 - 20);
        
        ctx.font = "18px Arial";
        ctx.fillStyle = "#bbb";
        ctx.fillText("Aperte [ESC] novamente para retornar à batalha", canvas.width / 2, canvas.height / 2 + 20);
        ctx.textAlign = "left"; // Reseta alinhamento
    }
}

// 8. Loop Principal
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// O loop roda direto, mas o estado inicial garante que começamos desenhando o Menu!
gameLoop();