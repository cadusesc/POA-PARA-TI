

const formBusca = document.getElementById("form-busca");
const campoBusca = document.getElementById("campo-busca");
const blocosEventos = document.querySelectorAll(".bloco-evento");
const mensagemSemResultado = document.getElementById("sem-resultado");

function limparTexto(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function filtrarEventos() {
  const termo = limparTexto(campoBusca.value);
  let encontrados = 0;

  blocosEventos.forEach(function (bloco) {
    const palavras = limparTexto(bloco.dataset.busca);
    const aparece = palavras.includes(termo);
    bloco.hidden = !aparece;
    if (aparece) encontrados++;
  });

  if (mensagemSemResultado) {
    mensagemSemResultado.hidden = encontrados > 0;
  }
}

if (formBusca && campoBusca) {
  formBusca.addEventListener("submit", function (evento) {
    if (blocosEventos.length > 0) {
      evento.preventDefault();
      filtrarEventos();
    }
  });

  if (blocosEventos.length > 0) {
    campoBusca.addEventListener("input", filtrarEventos);

    const parametros = new URLSearchParams(window.location.search);
    if (parametros.get("busca")) {
      campoBusca.value = parametros.get("busca");
      filtrarEventos();
    }
  }
}


const campoOrcamento = document.getElementById("orcamento");

function atualizarOrcamento() {
  const orcamento = Number(campoOrcamento.value);

  blocosEventos.forEach(function (bloco) {
    const preco = Number(bloco.dataset.preco);
    const aviso = bloco.querySelector(".aviso-orcamento");
    if (!aviso) return;

    if (preco <= orcamento) {
      aviso.textContent = "✔ Cabe no seu orçamento";
      aviso.className = "etiqueta cabe aviso-orcamento";
    } else {
      aviso.textContent = "✖ Acima do seu orçamento";
      aviso.className = "etiqueta nao-cabe aviso-orcamento";
    }
  });
}

if (campoOrcamento) {
  campoOrcamento.addEventListener("input", atualizarOrcamento);
  atualizarOrcamento();
}


function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
  const raioTerra = 6371;
  const paraRadianos = function (graus) { return (graus * Math.PI) / 180; };

  const dLat = paraRadianos(lat2 - lat1);
  const dLon = paraRadianos(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(paraRadianos(lat1)) * Math.cos(paraRadianos(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  return raioTerra * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

document.querySelectorAll(".btn-distancia").forEach(function (botao) {
  botao.addEventListener("click", function () {
    const destinoLat = Number(botao.dataset.lat);
    const destinoLon = Number(botao.dataset.lon);
    const saida = document.getElementById(botao.dataset.saida);

    if (!navigator.geolocation) {
      saida.textContent = "Seu navegador não suporta localização.";
      return;
    }

    saida.textContent = "Buscando sua localização...";

    navigator.geolocation.getCurrentPosition(
      function (posicao) {
        const km = calcularDistanciaKm(
          posicao.coords.latitude,
          posicao.coords.longitude,
          destinoLat,
          destinoLon
        );
        saida.textContent =
          "📍 Cerca de " + km.toFixed(1).replace(".", ",") + " km em linha reta de onde você está.";
      },
      function () {
        saida.textContent = "Não foi possível pegar sua localização. Permita o acesso e tente de novo.";
      }
    );
  });
});

const contagem = document.querySelector("[data-contagem]");

if (contagem) {
  const dataEvento = new Date(contagem.dataset.contagem);

  function atualizarContagem() {
    const diferenca = dataEvento - new Date();

    if (diferenca <= 0) {
      contagem.textContent = "🎉 O evento já começou ou já aconteceu!";
      return;
    }

    const dias = Math.floor(diferenca / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferenca / (1000 * 60 * 60)) % 24);
    contagem.textContent = "⏳ Faltam " + dias + " dias e " + horas + " horas";
  }

  atualizarContagem();
  setInterval(atualizarContagem, 60000);
}