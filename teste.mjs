// Fechamento promocional — demonstração independente com dados sintéticos.
const redes = [
  { rede: "Rede A", aptas: 80, aceites: 60, positivadas: 48 },
  { rede: "Rede B", aptas: 120, aceites: 70, positivadas: 42 },
  { rede: "Rede C", aptas: 20, aceites: 0, positivadas: 0 },
];
const entrada = { pre: { unidades: 600, lojasDias: 600 }, promo: { unidades: 900, lojasDias: 1200 } };
function resumir(linhas, { pre, promo }) {
  const seguras = linhas.map(({ rede, aptas, aceites, positivadas }) => {
    if (![aptas, aceites, positivadas].every(n => Number.isSafeInteger(n) && n >= 0) ||
        aceites > aptas || positivadas > aceites) throw new Error("Reconciliar o funil: " + rede);
    return { rede, aceitaramSemPositivar: aceites - positivadas,
      taxaPositivacao: aceites > 0 ? positivadas / aceites : null };
  });
  const soma = k => linhas.reduce((a, r) => a + r[k], 0);
  const total = Object.fromEntries(["aptas", "aceites", "positivadas"].map(k => [k, soma(k)]));
  const taxa = total.aceites > 0 ? total.positivadas / total.aceites : null;
  const media = d => d.lojasDias > 0 ? d.unidades / d.lojasDias : null;
  const anterior = media(pre), atual = media(promo);
  return { total, taxa, redes: seguras.sort((a, b) => b.aceitaramSemPositivar - a.aceitaramSemPositivar),
    variacaoBruta: pre.unidades > 0 ? promo.unidades / pre.unidades - 1 : null,
    variacaoPorLojaDia: anterior > 0 && atual !== null ? atual / anterior - 1 : null };
}
function checar(v, nome) { if (!v) throw new Error(nome); }
const r = resumir(redes, entrada);
checar(r.total.aptas === 220 && r.total.aceites === 130 && r.total.positivadas === 90, "Totais do funil");
checar(r.taxa === 90 / 130, "Taxa ponderada pelos aceites");
checar(r.redes[0].rede === "Rede B" && r.redes[0].aceitaramSemPositivar === 28, "Primeira rede por volume");
checar(r.redes[2].taxaPositivacao === null, "Zero aceites não é 0% de positivação");
checar(r.variacaoBruta === .5 && r.variacaoPorLojaDia === -.25, "Volume vs. unidade/loja-dia");
checar(resumir(redes,{ ...entrada, pre: { unidades: 0, lojasDias: 0 } }).variacaoPorLojaDia === null,"Sem base comparável");
let rejeitou = false;
try { resumir([{ rede:"Inválida", aptas: 4, aceites: 2, positivadas: 3 }], entrada); }
catch { rejeitou = true; }
checar(rejeitou, "Contagem impossível bloqueia o relatório");
console.log('7 verificações passaram.');