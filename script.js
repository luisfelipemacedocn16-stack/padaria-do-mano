var formulario = document.getElementById("formulario");
if (formulario) {
    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var campos = formulario.querySelectorAll("input, textarea");
        var aviso = document.getElementById("aviso");
        for (var i = 0; i < campos.length; i++) {
            if (campos[i].value.trim() === "") {
                aviso.textContent = "Preencha todos os campos.";
                campos[i].focus();
                return;
            }
            if (!campos[i].checkValidity()) {
                aviso.textContent = "Verifique o campo " + campos[i].name + ".";
                campos[i].focus();
                return;
            }
        }
        var telefone = formulario.querySelector('[name="telefone"]');
        if (telefone && telefone.value.replace(/\D/g, "").length < 10) {
            aviso.textContent = "Informe um telefone com DDD.";
            telefone.focus();
            return;
        }
        aviso.textContent = "Dados validados! Esta etapa ainda não envia nem salva informações.";
        formulario.reset();
    });
}
