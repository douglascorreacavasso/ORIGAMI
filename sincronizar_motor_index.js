#!/usr/bin/env node
"use strict";
// Sincroniza somente a cópia embutida do motor. Mantém o HTML autônomo
// quanto ao motor e não altera receitas, mesas, estilos ou outros scripts.
const fs = require("node:fs");
const path = require("node:path");
function sincronizar(html, motor) {
    const marca = "<script>/* js/dobra_motor.js */";
    const inicio = html.indexOf(marca);
    if (inicio < 0 || html.indexOf(marca, inicio + marca.length) >= 0)
        throw new Error("Bloco do motor ausente ou duplicado; nenhuma alteração realizada.");
    const fim = html.indexOf("</script>", inicio + marca.length);
    if (fim < 0) throw new Error("Fim do bloco não encontrado.");
    if (!motor.includes("raiz.dobraMotor=API") || /<\/script\b/i.test(motor))
        throw new Error("Motor inválido para incorporação.");
    const bloco = "\n" + motor.trim() + "\n";
    return html.slice(0, inicio + marca.length) + bloco + html.slice(fim);
}
function executar(args = process.argv.slice(2)) {
    if (args.some(a => a !== "--check")) throw new Error("Uso: node sincronizar_motor_index.js [--check]");
    const arquivo = path.join(__dirname, "index.html");
    const motor = fs.readFileSync(path.join(__dirname, "js", "dobra_motor.js"), "utf8");
    const html = fs.readFileSync(arquivo, "utf8");
    const novo = sincronizar(html, motor);
    if (novo === html) { console.log("OK: index.html e motor sincronizados."); return 0; }
    if (args.includes("--check")) { console.error("ERRO: o index.html ainda usa uma cópia antiga do motor."); return 1; }
    const tmp = arquivo + ".motor-sync-" + process.pid + ".tmp";
    try {
        fs.writeFileSync(tmp, novo, {encoding:"utf8", flag:"wx"});
        fs.renameSync(tmp, arquivo);
    } finally {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    }
    console.log("OK: motor atualizado no index.html; os demais blocos foram preservados.");
    return 0;
}
module.exports = { sincronizar, executar };
if (require.main === module) {
    try { process.exitCode = executar(); }
    catch (e) { console.error(e.message); process.exitCode = 1; }
}
