// ===== Referências dos elementos do DOM =====
const form = document.getElementById("form-cadastro");
const campoNome = document.getElementById("nome");
const campoQuantidade = document.getElementById("quantidade");
const campoData = document.getElementById("data-entrada");
const campoCep = document.getElementById("cep");
const btnBuscarCep = document.getElementById("btn-buscar-cep");

const campoLogradouro = document.getElementById("logradouro");
const campoBairro = document.getElementById("bairro");
const campoCidade = document.getElementById("cidade");
const campoUf = document.getElementById("uf");
const campoCategoria = document.getElementById("categoria");
const campoObservacoes = document.getElementById("observacoes");

const tbodyItens = document.getElementById("tbody-itens");
const totalItens = document.getElementById("total-itens");

const erroNome = document.getElementById("erro-nome");
const erroQuantidade = document.getElementById("erro-quantidade");
const erroData = document.getElementById("erro-data-entrada");
const erroCep = document.getElementById("erro-cep");
const statusCep = document.getElementById("status-cep");

// ===== Utilitários de UI de erro =====
function marcarErro(campo, elementoErro, mensagem) {
  campo.classList.add("campo-invalido");
  campo.setAttribute("aria-invalid", "true");
  elementoErro.textContent = mensagem;
}

function limparErro(campo, elementoErro) {
  campo.classList.remove("campo-invalido");
  campo.removeAttribute("aria-invalid");
  elementoErro.textContent = "";
}

// ===== Validações individuais =====
function validarNome() {
  const valor = campoNome.value.trim();
  if (valor.length === 0) {
    marcarErro(campoNome, erroNome, "Informe o nome do item.");
    return false;
  }
  if (valor.length < 3) {
    marcarErro(campoNome, erroNome, "O nome deve ter pelo menos 3 caracteres.");
    return false;
  }
  limparErro(campoNome, erroNome);
  return true;
}

function validarQuantidade() {
  const valor = campoQuantidade.value;
  if (valor === "") {
    marcarErro(campoQuantidade, erroQuantidade, "Informe a quantidade.");
    return false;
  }
  if (Number(valor) < 0) {
    marcarErro(campoQuantidade, erroQuantidade, "A quantidade não pode ser negativa.");
    return false;
  }
  limparErro(campoQuantidade, erroQuantidade);
  return true;
}

function validarData() {
  if (campoData.value === "") {
    marcarErro(campoData, erroData, "Informe a data de entrada.");
    return false;
  }
  limparErro(campoData, erroData);
  return true;
}

function validarCep(obrigatorio) {
  const valor = campoCep.value.replace(/\D/g, "");
  if (valor.length === 0) {
    if (obrigatorio) {
      marcarErro(campoCep, erroCep, "Informe o CEP.");
      return false;
    }
    limparErro(campoCep, erroCep);
    return true;
  }
  if (valor.length !== 8) {
    marcarErro(campoCep, erroCep, "O CEP deve ter 8 dígitos.");
    return false;
  }
  limparErro(campoCep, erroCep);
  return true;
}

// ===== Validação em tempo real (evento) =====
campoNome.addEventListener("blur", validarNome);
campoQuantidade.addEventListener("blur", validarQuantidade);
campoData.addEventListener("blur", validarData);
campoCep.addEventListener("blur", () => validarCep(false));

// Formata o CEP enquanto o usuário digita (00000-000)
campoCep.addEventListener("input", () => {
  let valor = campoCep.value.replace(/\D/g, "").slice(0, 8);
  if (valor.length > 5) {
    valor = valor.slice(0, 5) + "-" + valor.slice(5);
  }
  campoCep.value = valor;
});

// ===== Requisição assíncrona: busca de endereço pelo CEP (ViaCEP) =====
async function buscarEnderecoPorCep() {
  if (!validarCep(true)) {
    return;
  }

  const cepLimpo = campoCep.value.replace(/\D/g, "");

  statusCep.textContent = "Buscando endereço...";
  btnBuscarCep.disabled = true;
  limparCamposEndereco();

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

    if (!resposta.ok) {
      throw new Error("Falha na comunicação com o serviço de CEP.");
    }

    const dados = await resposta.json();

    if (dados.erro) {
      marcarErro(campoCep, erroCep, "CEP não encontrado.");
      statusCep.textContent = "";
      return;
    }

    campoLogradouro.value = dados.logradouro || "";
    campoBairro.value = dados.bairro || "";
    campoCidade.value = dados.localidade || "";
    campoUf.value = dados.uf || "";

    statusCep.textContent = "Endereço preenchido automaticamente.";
  } catch (erro) {
    statusCep.textContent = "";
    marcarErro(campoCep, erroCep, "Não foi possível buscar o CEP. Verifique sua conexão.");
    console.error(erro);
  } finally {
    btnBuscarCep.disabled = false;
  }
}

function limparCamposEndereco() {
  campoLogradouro.value = "";
  campoBairro.value = "";
  campoCidade.value = "";
  campoUf.value = "";
}

// ===== Inserção do item cadastrado na tabela =====
function formatarDataBr(valorIso) {
  const [ano, mes, dia] = valorIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function adicionarItemNaTabela() {
  const linha = document.createElement("tr");

  const nomeTexto = campoNome.value.trim();
  const categoriaTexto = campoCategoria.options[campoCategoria.selectedIndex].text;
  const quantidadeTexto = campoQuantidade.value;
  const dataTexto = formatarDataBr(campoData.value);

  [nomeTexto, categoriaTexto, quantidadeTexto, dataTexto].forEach((texto) => {
    const celula = document.createElement("td");
    celula.textContent = texto;
    linha.appendChild(celula);
  });

  const celulaAcao = document.createElement("td");
  const botaoRemover = document.createElement("button");
  botaoRemover.type = "button";
  botaoRemover.className = "btn-remover";
  botaoRemover.textContent = "Remover";
  celulaAcao.appendChild(botaoRemover);
  linha.appendChild(celulaAcao);

  tbodyItens.appendChild(linha);
  totalItens.textContent = tbodyItens.querySelectorAll("tr").length;
}

// ===== Remoção de itens (delegação de evento) =====
tbodyItens.addEventListener("click", (evento) => {
  if (evento.target.classList.contains("btn-remover")) {
    const linha = evento.target.closest("tr");
    linha.remove();
    totalItens.textContent = tbodyItens.querySelectorAll("tr").length;
  }
});

btnBuscarCep.addEventListener("click", buscarEnderecoPorCep);

// Também busca automaticamente ao sair do campo, se o CEP estiver completo
campoCep.addEventListener("blur", () => {
  const valor = campoCep.value.replace(/\D/g, "");
  if (valor.length === 8) {
    buscarEnderecoPorCep();
  }
});

// ===== Validação geral no envio do formulário =====
form.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nomeValido = validarNome();
  const quantidadeValida = validarQuantidade();
  const dataValida = validarData();
  const cepValido = validarCep(false);

  if (nomeValido && quantidadeValida && dataValida && cepValido) {
    adicionarItemNaTabela();
    alert("Item cadastrado com sucesso!");
    form.reset();
    limparCamposEndereco();
    statusCep.textContent = "";
  } else {
    statusCep.textContent = "";
    const primeiroCampoComErro = form.querySelector(".campo-invalido");
    if (primeiroCampoComErro) {
      primeiroCampoComErro.focus();
    }
  }
});
